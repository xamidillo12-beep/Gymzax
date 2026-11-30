import hashlib
import hmac
import json
import math
import re
import secrets
import threading
import time

from django.conf import settings
from django.contrib.auth import get_user_model, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_GET, require_POST


OTP_TTL = 180
OTP_COOLDOWN = 60
OTP_MAX_ATTEMPTS = 5
OTP_MAX_PER_HOUR = 5
OTP_MAX_PER_IP = 20
DEMO_PHONE = '+998900000000'
NAME_RE = re.compile(r"^[^\W\d_][^\W\d_’'ʻʼ`\- ]{1,39}$", re.UNICODE)
_pending_codes = {}
_send_log = {}
_otp_lock = threading.Lock()


def login_page(request):
    return render(request, 'login.html')


def _error(code, status=400, **extra):
    return JsonResponse({'error': code, **extra}, status=status)


def _read_json(request):
    if not request.content_type or request.content_type != 'application/json':
        return None, _error('BAD_REQUEST', 415)
    if len(request.body) > 10_000:
        return None, _error('BAD_REQUEST', 400)
    try:
        return json.loads(request.body or b'{}'), None
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None, _error('BAD_REQUEST', 400)


def _normalize_phone(value):
    digits = re.sub(r'\D', '', str(value or ''))
    if re.fullmatch(r'998\d{9}', digits):
        return '+' + digits
    if re.fullmatch(r'\d{9}', digits):
        return '+998' + digits
    return None


def _clean_name(value):
    return ' '.join(str(value or '').strip().split())


def _code_hash(phone, code):
    key = settings.SECRET_KEY.encode('utf-8')
    return hmac.new(key, f'{phone}:{code}'.encode('utf-8'), hashlib.sha256).digest()


def _rate_wait(key, limit, now):
    entries = [stamp for stamp in _send_log.get(key, []) if now - stamp < 3600]
    if len(entries) >= limit:
        _send_log[key] = entries
        return max(1, math.ceil(3600 - (now - entries[0])))
    entries.append(now)
    _send_log[key] = entries
    return 0


def _public_user(user):
    return {
        'id': user.pk,
        'firstName': user.first_name,
        'lastName': user.last_name,
        'phone': user.username,
    }


@require_POST
def api_otp_send(request):
    body, error = _read_json(request)
    if error:
        return error
    if not isinstance(body, dict):
        return _error('BAD_REQUEST')

    mode = 'register' if body.get('mode') == 'register' else 'login'
    phone = _normalize_phone(body.get('phone'))
    first_name = _clean_name(body.get('firstName')) if mode == 'register' else ''
    last_name = _clean_name(body.get('lastName')) if mode == 'register' else ''

    if mode == 'register':
        if not NAME_RE.fullmatch(first_name):
            return _error('FIRST_NAME_INVALID', field='firstName')
        if not NAME_RE.fullmatch(last_name):
            return _error('LAST_NAME_INVALID', field='lastName')
    if not phone:
        return _error('PHONE_INVALID', field='phone')

    User = get_user_model()
    if mode == 'login' and phone == DEMO_PHONE:
        if not User.objects.filter(username=phone).exists():
            demo_user = User(username=phone, first_name='Demo', last_name='Sportchi')
            demo_user.set_unusable_password()
            demo_user.save()
    exists = User.objects.filter(username=phone).exists()
    if mode == 'register' and exists:
        return _error('USER_EXISTS', 409, field='phone')
    if mode == 'login' and not exists:
        return _error('USER_NOT_FOUND', 404, field='phone')

    now = time.time()
    ip = request.META.get('REMOTE_ADDR', 'unknown')
    with _otp_lock:
        previous = _pending_codes.get(phone)
        if previous and now - previous['sent_at'] < OTP_COOLDOWN:
            wait = math.ceil(OTP_COOLDOWN - (now - previous['sent_at']))
            return _error('RESEND_WAIT', 429, wait=wait)

        wait_phone = _rate_wait('p|' + phone, OTP_MAX_PER_HOUR, now)
        wait_ip = _rate_wait('i|' + ip, OTP_MAX_PER_IP, now) if not wait_phone else 0
        if wait_phone or wait_ip:
            return _error('TOO_MANY_ATTEMPTS', 429, wait=wait_phone or wait_ip)

        code = f'{secrets.randbelow(1_000_000):06d}'
        _pending_codes[phone] = {
            'mode': mode,
            'hash': _code_hash(phone, code),
            'expires': now + OTP_TTL,
            'attempts': 0,
            'sent_at': now,
            'first_name': first_name,
            'last_name': last_name,
        }

    print(f'[SMS demo] {phone}: GYMZAX tasdiqlash kodi — {code}')
    response = {'ok': True, 'phone': phone, 'ttl': OTP_TTL, 'cooldown': OTP_COOLDOWN}
    if settings.DEBUG:
        response['devCode'] = code
    return JsonResponse(response)


@require_POST
def api_otp_verify(request):
    body, error = _read_json(request)
    if error:
        return error
    if not isinstance(body, dict):
        return _error('BAD_REQUEST')

    phone = _normalize_phone(body.get('phone'))
    code = re.sub(r'\D', '', str(body.get('code') or ''))
    if not phone:
        return _error('PHONE_INVALID')
    if len(code) != 6:
        return _error('CODE_INVALID')

    now = time.time()
    with _otp_lock:
        otp = _pending_codes.get(phone)
        if not otp or otp['expires'] < now:
            _pending_codes.pop(phone, None)
            return _error('CODE_EXPIRED', 410)
        if otp['attempts'] >= OTP_MAX_ATTEMPTS:
            _pending_codes.pop(phone, None)
            return _error('TOO_MANY_ATTEMPTS', 429)
        if not hmac.compare_digest(otp['hash'], _code_hash(phone, code)):
            otp['attempts'] += 1
            left = OTP_MAX_ATTEMPTS - otp['attempts']
            if left <= 0:
                _pending_codes.pop(phone, None)
                return _error('TOO_MANY_ATTEMPTS', 429)
            return _error('CODE_INVALID', 401, left=left)
        _pending_codes.pop(phone, None)

    User = get_user_model()
    is_new = False
    if otp['mode'] == 'register':
        if User.objects.filter(username=phone).exists():
            return _error('USER_EXISTS', 409)
        user = User.objects.create_user(
            username=phone,
            password=None,
            first_name=otp['first_name'],
            last_name=otp['last_name'],
        )
        is_new = True
    else:
        user = User.objects.filter(username=phone).first()
        if user is None:
            return _error('USER_NOT_FOUND', 404)

    remember = otp['mode'] == 'register' or bool(body.get('remember'))
    auth_login(request, user, backend='django.contrib.auth.backends.ModelBackend')
    request.session.set_expiry(60 * 60 * 24 * 30 if remember else 0)
    return JsonResponse(
        {'user': _public_user(user), 'isNew': is_new},
        status=201 if is_new else 200,
    )


@require_GET
def api_me(request):
    user = request.user
    return JsonResponse({'user': _public_user(user) if user.is_authenticated else None})


@require_POST
def api_logout(request):
    auth_logout(request)
    return JsonResponse({'ok': True})


@login_required
def home(request):
    return render(request, 'home.html')
