/* =========================================================
   GYMZAX.uz — mobil login: telefon raqam + 6 xonali SMS kod
   Django backend: /api/otp/* va /api/me
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Sozlamalar ---------- */
  const API_BASE = '';
  const AFTER_LOGIN_URL = '/shop/';

  /* ---------- Tarjimalar: UZ (lotin), ЎЗ (kirill), EN, RU ---------- */
  const I18N = {
    uz: {
      signin: 'Kirish', signup: 'Roʻyxatdan oʻtish',
      title_signin: 'Xush kelibsiz', sub_signin: 'Raqamingizni kiriting — SMS orqali kod yuboramiz',
      title_signup: 'Akkaunt ochish', sub_signup: 'Ism, familiya va telefon raqam. Parol yoʻq — SMS kod bilan kirasiz.',
      step_name: 'Ism', step_phone: 'Raqam', step_code: 'Kod',
      ph_first: 'Ism', ph_last: 'Familiya', ph_phone: 'Telefon raqam',
      remember: 'Meni eslab qol', get_code: 'Kod olish',
      no_account: 'Akkauntingiz yoʻqmi?', signup_link: 'Roʻyxatdan oʻting',
      have_account: 'Akkauntingiz bormi?', signin_link: 'Kirish',
      change_number: 'Raqamni oʻzgartirish', title_code: 'Kodni kiriting',
      sub_code: '{phone} raqamiga 6 xonali kod yubordik', otp_label: '6 xonali SMS kod',
      verify: 'Tasdiqlash', resend_in: 'Kodni qayta yuborish: {time}', resend: 'Kodni qayta yuborish',
      code_resent: 'Yangi kod yuborildi', code_still_valid: 'Avvalgi kod hali amal qiladi',
      done_title: 'Salom, {name}!', done_sub_new: 'Akkauntingiz ochildi. GYMZAX oilasiga xush kelibsiz!',
      done_sub: 'Akkauntingizga muvaffaqiyatli kirdingiz.', continue: 'Davom etish', logout: 'Chiqish',
      privacy: 'Maʼlumotlaringiz hech qachon uchinchi shaxslarga berilmaydi',
      dev_text: 'SMS oʻrniga:', dev_tap: 'bosing',
      notice_file: 'Sahifani server orqali oching: terminalda «npm start», keyin http://localhost:3000',
      err_first: 'Ismingizni kiriting', err_last: 'Familiyangizni kiriting', err_name: 'Faqat harflar, 2–40 ta',
      err_phone: 'Raqamni toʻliq kiriting (9 ta raqam)',
      err_not_registered: 'Bu raqam hali roʻyxatdan oʻtmagan.', err_registered: 'Bu raqam allaqachon roʻyxatdan oʻtgan.',
      err_code_len: '6 xonali kodni kiriting', err_code: 'Kod notoʻgʻri. Yana {n} ta urinish qoldi.',
      err_code_expired: 'Kod muddati tugadi. Yangi kod oling.', err_attempts: 'Urinishlar tugadi. Yangi kod oling.',
      err_cooldown: 'Yangi kodni {s} soniyadan keyin olish mumkin.',
      err_rate: 'Juda koʻp urinish. Birozdan keyin qayta urinib koʻring.',
      err_sms: 'SMS yuborib boʻlmadi. Qayta urinib koʻring.', err_network: 'Server bilan aloqa yoʻq. Internetni tekshiring.',
      err_generic: 'Xatolik yuz berdi ({code}). Qayta urinib koʻring.',
      err_no_backend: 'Django server javob bermayapti. Terminalda «python manage.py runserver» ni ishga tushiring.',
    },
    oz: {
      signin: 'Кириш', signup: 'Рўйхатдан ўтиш',
      title_signin: 'Хуш келибсиз', sub_signin: 'Рақамингизни киритинг — SMS орқали код юборамиз',
      title_signup: 'Аккаунт очиш', sub_signup: 'Исм, фамилия ва телефон рақам. Парол йўқ — SMS код билан кирасиз.',
      step_name: 'Исм', step_phone: 'Рақам', step_code: 'Код',
      ph_first: 'Исм', ph_last: 'Фамилия', ph_phone: 'Телефон рақам',
      remember: 'Мени эслаб қол', get_code: 'Код олиш',
      no_account: 'Аккаунтингиз йўқми?', signup_link: 'Рўйхатдан ўтинг',
      have_account: 'Аккаунтингиз борми?', signin_link: 'Кириш',
      change_number: 'Рақамни ўзгартириш', title_code: 'Кодни киритинг',
      sub_code: '{phone} рақамига 6 хонали код юбордик', otp_label: '6 хонали SMS код',
      verify: 'Тасдиқлаш', resend_in: 'Кодни қайта юбориш: {time}', resend: 'Кодни қайта юбориш',
      code_resent: 'Янги код юборилди', code_still_valid: 'Аввалги код ҳали амал қилади',
      done_title: 'Салом, {name}!', done_sub_new: 'Аккаунтингиз очилди. GYMZAX оиласига хуш келибсиз!',
      done_sub: 'Аккаунтингизга муваффақиятли кирдингиз.', continue: 'Давом этиш', logout: 'Чиқиш',
      privacy: 'Маълумотларингиз ҳеч қачон учинчи шахсларга берилмайди',
      dev_text: 'SMS ўрнига:', dev_tap: 'босинг',
      notice_file: 'Саҳифани сервер орқали очинг: терминалда «npm start», кейин http://localhost:3000',
      err_first: 'Исмингизни киритинг', err_last: 'Фамилиянгизни киритинг', err_name: 'Фақат ҳарфлар, 2–40 та',
      err_phone: 'Рақамни тўлиқ киритинг (9 та рақам)',
      err_not_registered: 'Бу рақам ҳали рўйхатдан ўтмаган.', err_registered: 'Бу рақам аллақачон рўйхатдан ўтган.',
      err_code_len: '6 хонали кодни киритинг', err_code: 'Код нотўғри. Яна {n} та уриниш қолди.',
      err_code_expired: 'Код муддати тугади. Янги код олинг.', err_attempts: 'Уринишлар тугади. Янги код олинг.',
      err_cooldown: 'Янги кодни {s} сониядан кейин олиш мумкин.',
      err_rate: 'Жуда кўп уриниш. Бироздан кейин қайта уриниб кўринг.',
      err_sms: 'SMS юбориб бўлмади. Қайта уриниб кўринг.', err_network: 'Сервер билан алоқа йўқ. Интернетни текширинг.',
      err_generic: 'Хатолик юз берди ({code}). Қайта уриниб кўринг.',
      err_no_backend: 'Django server жавоб бермаяпти. «python manage.py runserver» ни ишга туширинг.',
    },
    en: {
      signin: 'Sign in', signup: 'Sign up',
      title_signin: 'Welcome back', sub_signin: 'Enter your number — we’ll text you a code',
      title_signup: 'Create account', sub_signup: 'Just your name and phone number. No password — you sign in with an SMS code.',
      step_name: 'Name', step_phone: 'Phone', step_code: 'Code',
      ph_first: 'First name', ph_last: 'Last name', ph_phone: 'Phone number',
      remember: 'Keep me signed in', get_code: 'Get code',
      no_account: 'Don’t have an account?', signup_link: 'Sign up',
      have_account: 'Already have an account?', signin_link: 'Sign in',
      change_number: 'Change number', title_code: 'Enter the code',
      sub_code: 'We sent a 6-digit code to {phone}', otp_label: '6-digit SMS code',
      verify: 'Verify', resend_in: 'Resend code in {time}', resend: 'Resend code',
      code_resent: 'A new code has been sent', code_still_valid: 'Your previous code is still valid',
      done_title: 'Hi, {name}!', done_sub_new: 'Your account is ready. Welcome to the GYMZAX family!',
      done_sub: 'You’re signed in.', continue: 'Continue', logout: 'Log out',
      privacy: 'Your details are never shared with third parties',
      dev_text: 'Instead of SMS:', dev_tap: 'tap',
      notice_file: 'Open the page through the server: run “npm start”, then http://localhost:3000',
      err_first: 'Enter your first name', err_last: 'Enter your last name', err_name: 'Letters only, 2–40 characters',
      err_phone: 'Enter the full number (9 digits)',
      err_not_registered: 'This number isn’t registered yet.', err_registered: 'This number is already registered.',
      err_code_len: 'Enter the 6-digit code', err_code: 'Wrong code. {n} attempts left.',
      err_code_expired: 'The code has expired. Request a new one.', err_attempts: 'Too many attempts. Request a new code.',
      err_cooldown: 'You can request a new code in {s} s.',
      err_rate: 'Too many requests. Please try again later.',
      err_sms: 'Couldn’t send the SMS. Please try again.', err_network: 'Can’t reach the server. Check your connection.',
      err_generic: 'Something went wrong ({code}). Please try again.',
      err_no_backend: 'The Django server isn’t responding. Run “python manage.py runserver” in the terminal.',
    },
    ru: {
      signin: 'Вход', signup: 'Регистрация',
      title_signin: 'С возвращением', sub_signin: 'Введите номер — мы отправим код по SMS',
      title_signup: 'Создать аккаунт', sub_signup: 'Только имя и номер телефона. Без пароля — вход по SMS-коду.',
      step_name: 'Имя', step_phone: 'Номер', step_code: 'Код',
      ph_first: 'Имя', ph_last: 'Фамилия', ph_phone: 'Номер телефона',
      remember: 'Запомнить меня', get_code: 'Получить код',
      no_account: 'Нет аккаунта?', signup_link: 'Зарегистрироваться',
      have_account: 'Уже есть аккаунт?', signin_link: 'Войти',
      change_number: 'Изменить номер', title_code: 'Введите код',
      sub_code: 'Мы отправили 6-значный код на {phone}', otp_label: '6-значный SMS-код',
      verify: 'Подтвердить', resend_in: 'Отправить код повторно через {time}', resend: 'Отправить код повторно',
      code_resent: 'Новый код отправлен', code_still_valid: 'Предыдущий код ещё действует',
      done_title: 'Привет, {name}!', done_sub_new: 'Аккаунт создан. Добро пожаловать в GYMZAX!',
      done_sub: 'Вы успешно вошли.', continue: 'Продолжить', logout: 'Выйти',
      privacy: 'Ваши данные никогда не передаются третьим лицам',
      dev_text: 'Вместо SMS:', dev_tap: 'нажмите',
      notice_file: 'Откройте страницу через сервер: «npm start», затем http://localhost:3000',
      err_first: 'Введите имя', err_last: 'Введите фамилию', err_name: 'Только буквы, 2–40 символов',
      err_phone: 'Введите номер полностью (9 цифр)',
      err_not_registered: 'Этот номер ещё не зарегистрирован.', err_registered: 'Этот номер уже зарегистрирован.',
      err_code_len: 'Введите 6-значный код', err_code: 'Неверный код. Осталось попыток: {n}.',
      err_code_expired: 'Срок действия кода истёк. Запросите новый.', err_attempts: 'Слишком много попыток. Запросите новый код.',
      err_cooldown: 'Новый код можно запросить через {s} с.',
      err_rate: 'Слишком много запросов. Попробуйте позже.',
      err_sms: 'Не удалось отправить SMS. Попробуйте ещё раз.', err_network: 'Нет связи с сервером. Проверьте интернет.',
      err_generic: 'Произошла ошибка ({code}). Попробуйте ещё раз.',
      err_no_backend: 'Django-сервер не отвечает. Выполните «python manage.py runserver» в терминале.',
    },
  };

  /* ---------- Holat ---------- */
  const state = {
    lang: detectLang(),
    mode: 'signin',
    step: 'phone',    // phone | code | done
    phone: '',        // +998XXXXXXXXX
    resendAt: 0,
    timerId: 0,
    busy: false,
    user: null,
    isNew: false,
    errors: {},       // har bir maydon xatosi — til almashganda qayta tarjima qilinadi
    info: null,
    notice: null,     // kartaning tepasidagi sariq ogohlantirish
    dev: null,        // TEST rejim: { phone, code }
    prevDigits: '',
    webOtp: null,
  };

  /* ---------- DOM ---------- */
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const el = {
    card: $('#card'),
    stepPhone: $('#stepPhone'), stepCode: $('#stepCode'), stepDone: $('#stepDone'),
    firstName: $('#firstName'), lastName: $('#lastName'), phone: $('#phone'), remember: $('#remember'),
    sendBtn: $('#sendBtn'), verifyBtn: $('#verifyBtn'), resendBtn: $('#resendBtn'), resendTimer: $('#resendTimer'),
    backBtn: $('#backBtn'), codeSub: $('#codeSub'), codeInfo: $('#codeInfo'),
    otp: $('#otp'), otpInput: $('#otpInput'), cells: $$('.otp__cell'),
    doneTitle: $('#doneTitle'), doneSub: $('#doneSub'), avatar: $('#avatar'),
    profileName: $('#profileName'), profilePhone: $('#profilePhone'),
    continueBtn: $('#continueBtn'), logoutBtn: $('#logoutBtn'),
    devcode: $('#devcode'), devcodeValue: $('#devcodeValue'), notice: $('#notice'),
  };
  const fields = {
    first: { input: el.firstName, wrap: $('#firstField'), err: $('#firstError') },
    last: { input: el.lastName, wrap: $('#lastField'), err: $('#lastError') },
    phone: { input: el.phone, wrap: $('#phoneField'), err: $('#phoneError') },
    code: { input: el.otpInput, wrap: el.otp, err: $('#codeError') },
  };

  /* ---------- Til ---------- */
  function detectLang() {
    try {
      const saved = localStorage.getItem('gz_lang');
      if (saved && I18N[saved]) return saved;
    } catch { /* localStorage yopiq bo'lishi mumkin */ }
    for (const l of navigator.languages || [navigator.language || '']) {
      const x = String(l).toLowerCase();
      if (x.startsWith('uz-cyrl')) return 'oz';
      if (x.startsWith('uz')) return 'uz';
      if (x.startsWith('ru')) return 'ru';
      if (x.startsWith('en')) return 'en';
    }
    return 'uz';
  }

  function t(key, vars = {}) {
    const s = (I18N[state.lang] && I18N[state.lang][key]) ?? I18N.uz[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  }

  function setLang(lang) {
    if (!I18N[lang]) return;
    state.lang = lang;
    try { localStorage.setItem('gz_lang', lang); } catch { /* ignore */ }
    applyI18n();
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === 'oz' ? 'uz-Cyrl' : state.lang;
    $$('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((n) => { n.placeholder = t(n.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    document.title = `GYMZAX.uz — ${t(state.mode === 'signup' ? 'signup' : 'signin')}`;
    Object.keys(fields).forEach(renderError);
    renderInfo();
    renderNotice();
    renderCodeSub();
    if (state.step === 'code') tick();
    if (state.step === 'done') renderDone();
  }

  /* ---------- Telefon raqam formati: 90 123 45 67 ---------- */
  const onlyDigits = (s) => String(s).replace(/\D/g, '');

  function formatNational(d) {
    return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
  }

  function nationalDigits(raw) {
    let d = onlyDigits(raw);
    if (d.length >= 12 && d.startsWith('998')) d = d.slice(3);
    return d.slice(0, 9);
  }

  function formatPhoneInput(e) {
    const input = el.phone;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    let digits = onlyDigits(raw);
    let before = onlyDigits(raw.slice(0, caret)).length;

    // "+998 90 123 45 67" deb yozilsa yoki qo'yilsa (paste/autofill) — 10-raqam kelganda 998 ni olib tashlaymiz
    if (digits.length > 9 && digits.startsWith('998')) {
      digits = digits.slice(3);
      before = Math.max(0, before - 3);
    }
    // Faqat probel o'chirilgan bo'lsa — undan oldingi raqamni o'chiramiz
    if (e.inputType === 'deleteContentBackward' && digits === state.prevDigits && before > 0) {
      digits = digits.slice(0, before - 1) + digits.slice(before);
      before -= 1;
    }
    digits = digits.slice(0, 9);
    before = Math.min(before, digits.length);

    const formatted = formatNational(digits);
    input.value = formatted;
    let pos = 0;
    for (let seen = 0; pos < formatted.length && seen < before; pos++) if (/\d/.test(formatted[pos])) seen++;
    if (document.activeElement === input) input.setSelectionRange(pos, pos);
    state.prevDigits = digits;

    if (state.errors.phone) setError('phone', null);
    renderStepper();
  }

  const displayPhone = (p) => {
    const d = onlyDigits(p).slice(-9);
    return `+998 ${formatNational(d)}`.replace(/ /g, ' '); // raqam bo'linib ketmasin
  };

  /* ---------- Tekshiruv ---------- */
  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'ʻʼ‘’`\- ]{0,38}[\p{L}\p{M}]$/u;
  const cleanName = (s) => s.replace(/\s+/g, ' ').trim();
  const isValidName = (s) => NAME_RE.test(cleanName(s));
  const isValidPhone = (d) => /^[1-9]\d{8}$/.test(d);

  /* ---------- Xatolar va xabarlar ---------- */
  function setError(name, key, vars, action) {
    state.errors[name] = key ? { key, vars: vars || {}, action } : null;
    renderError(name);
  }

  function renderError(name) {
    const f = fields[name];
    const e = state.errors[name];
    f.err.textContent = '';
    f.err.classList.toggle('is-visible', Boolean(e));
    f.wrap.classList.toggle('is-invalid', Boolean(e) && name !== 'code');
    f.input.setAttribute('aria-invalid', e ? 'true' : 'false');
    if (!e) return;
    f.err.append(t(e.key, e.vars));
    if (e.action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'error__action';
      b.textContent = t(e.action.label);
      b.addEventListener('click', e.action.run);
      f.err.append(' ', b);
    }
  }

  function clearErrors() {
    Object.keys(fields).forEach((n) => setError(n, null));
  }

  function setInfo(key) {
    state.info = key;
    renderInfo();
  }

  function renderInfo() {
    el.codeInfo.hidden = !state.info;
    el.codeInfo.textContent = state.info ? t(state.info) : '';
  }

  function showNotice(key) {
    state.notice = key;
    renderNotice();
  }

  function renderNotice() {
    el.notice.hidden = !state.notice;
    el.notice.textContent = state.notice ? t(state.notice) : '';
  }

  const buzz = () => { try { navigator.vibrate && navigator.vibrate(30); } catch { /* ignore */ } };

  function shakeOtp() {
    el.otp.classList.remove('is-error');
    void el.otp.offsetWidth; // animatsiyani qayta boshlash
    el.otp.classList.add('is-error');
  }

  function setBusy(btn, on) {
    state.busy = on;
    btn.disabled = on;
    btn.classList.toggle('is-loading', on);
    btn.setAttribute('aria-busy', String(on));
  }

  /* ---------- Backend bilan aloqa ---------- */
  async function api(path, body) {
    let res;
    try {
      const csrfCookie = document.cookie.split('; ').find((cookie) => cookie.startsWith('csrftoken='));
      const csrfToken = csrfCookie
        ? decodeURIComponent(csrfCookie.slice('csrftoken='.length))
        : document.querySelector('[name=csrfmiddlewaretoken]')?.value || '';
      res = await fetch(API_BASE + path, {
        method: body ? 'POST' : 'GET',
        headers: body ? {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken,
        } : {},
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'same-origin',
      });
    } catch {
      throw Object.assign(new Error('NETWORK'), { code: 'NETWORK', data: {} });
    }
    let data = null;
    if ((res.headers.get('content-type') || '').includes('application/json')) {
      try { data = await res.json(); } catch { /* buzuq JSON */ }
    }
    if (!data || (
      typeof data.ok !== 'boolean'
      && !Object.prototype.hasOwnProperty.call(data, 'user')
      && !data.error
    )) {
      console.warn(`[GYMZAX] ${path}: backend javob bermadi (HTTP ${res.status}). Sahifani «npm start» orqali, http://localhost:3000 dan oching.`);
      throw Object.assign(new Error('NO_BACKEND'), { code: 'NO_BACKEND', data: {}, status: res.status });
    }
    if (!res.ok || data.ok === false || data.error) {
      const code = data.error || 'GENERIC';
      throw Object.assign(new Error(code), { code, data, status: res.status });
    }
    return data;
  }

  /* ---------- Rejim va qadamlar ---------- */
  function setMode(mode) {
    state.mode = mode;
    el.card.dataset.mode = mode;
    $$('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    document.title = `GYMZAX.uz — ${t(mode === 'signup' ? 'signup' : 'signin')}`;
    clearErrors();
    showStep('phone');
  }

  function showStep(step) {
    state.step = step;
    el.card.dataset.step = step;
    el.stepPhone.hidden = step !== 'phone';
    el.stepCode.hidden = step !== 'code';
    el.stepDone.hidden = step !== 'done';
    // shu qadamning kirish animatsiyasini qayta ishga tushirish
    const active = { phone: el.stepPhone, code: el.stepCode, done: el.stepDone }[step];
    active.classList.remove('step');
    void active.offsetWidth;
    active.classList.add('step');
    if (step !== 'code') {
      stopTimer();
      hideDevCode();
      stopWebOtp();
    }
    renderStepper();
  }

  function renderStepper() {
    const namesOk = isValidName(el.firstName.value) && isValidName(el.lastName.value);
    let active = 1;
    if (state.step === 'code') active = 3;
    else if (namesOk || document.activeElement === el.phone) active = 2;
    $$('.stepper__item').forEach((li) => {
      const s = Number(li.dataset.s);
      const done = s < active && (s !== 1 || namesOk || state.step === 'code');
      li.classList.toggle('is-done', done);
      li.classList.toggle('is-active', s === active);
    });
  }

  function renderCodeSub() {
    el.codeSub.textContent = '';
    if (!state.phone) return;
    const [a, b = ''] = t('sub_code').split('{phone}');
    const strong = document.createElement('b');
    strong.textContent = displayPhone(state.phone);
    el.codeSub.append(a, strong, b);
  }

  /* ---------- 1-qadam: kod so'rash ---------- */
  function handleSendError(err, target) {
    switch (err.code) {
      case 'USER_NOT_FOUND':
        setError(target, 'err_not_registered', {}, { label: 'signup_link', run: () => setMode('signup') });
        break;
      case 'USER_EXISTS':
        setError(target, 'err_registered', {}, { label: 'signin_link', run: () => setMode('signin') });
        break;
      case 'PHONE_INVALID': setError('phone', 'err_phone'); break;
      case 'FIRST_NAME_INVALID':
      case 'LAST_NAME_INVALID':
        setError(err.data.field === 'lastName' ? 'last' : 'first', 'err_name');
        break;
      case 'RESEND_WAIT': setError(target, 'err_cooldown', { s: err.data.wait }); break;
      case 'TOO_MANY_ATTEMPTS': setError(target, 'err_rate'); break;
      case 'NETWORK': setError(target, 'err_network'); break;
      case 'NO_BACKEND': setError(target, 'err_no_backend'); showNotice('err_no_backend'); break;
      default:
        console.warn('[GYMZAX] Kutilmagan javob:', err.code, err.status);
        setError(target, 'err_generic', { code: err.code });
    }
    buzz();
  }

  async function onSendCode(e) {
    e.preventDefault();
    if (state.busy) return;
    clearErrors();

    let firstInvalid = null;
    if (state.mode === 'signup') {
      const f = cleanName(el.firstName.value);
      const l = cleanName(el.lastName.value);
      if (!f) setError('first', 'err_first');
      else if (!isValidName(f)) setError('first', 'err_name');
      if (!l) setError('last', 'err_last');
      else if (!isValidName(l)) setError('last', 'err_name');
      if (state.errors.first) firstInvalid = el.firstName;
      else if (state.errors.last) firstInvalid = el.lastName;
    }
    const digits = nationalDigits(el.phone.value);
    if (!isValidPhone(digits)) {
      setError('phone', 'err_phone');
      firstInvalid = firstInvalid || el.phone;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      buzz();
      return;
    }

    const phone = `+998${digits}`;
    setBusy(el.sendBtn, true);
    try {
      const data = await api('/api/otp/send', {
        mode: state.mode === 'signup' ? 'register' : 'login',
        phone,
        firstName: cleanName(el.firstName.value),
        lastName: cleanName(el.lastName.value),
      });
      state.phone = phone;
      if (data.devCode) state.dev = { phone, code: data.devCode };
      goCode(data.cooldown);
    } catch (err) {
      if (err.code === 'RESEND_WAIT') {
        // Kod yaqinda yuborilgan — o'sha kod hali amal qiladi, kiritish oynasiga o'tamiz
        state.phone = phone;
        goCode(err.data.wait, 'code_still_valid');
      } else {
        handleSendError(err, 'phone');
      }
    } finally {
      setBusy(el.sendBtn, false);
    }
  }

  /* ---------- 2-qadam: kodni kiritish ---------- */
  function goCode(resendIn, infoKey) {
    showStep('code');
    el.otpInput.value = '';
    el.otp.classList.remove('is-error');
    renderOtp();
    setError('code', null);
    setInfo(infoKey || null);
    renderCodeSub();
    startTimer(resendIn ?? 60);
    if (state.dev && state.dev.phone === state.phone) showDevCode(state.dev.code);
    startWebOtp();
    setTimeout(() => el.otpInput.focus({ preventScroll: true }), 80);
  }

  function renderOtp() {
    const v = el.otpInput.value;
    const focused = document.activeElement === el.otpInput;
    el.cells.forEach((c, i) => {
      c.textContent = v[i] || '';
      c.classList.toggle('is-filled', i < v.length);
      c.classList.toggle('is-active', focused && i === Math.min(v.length, 5));
    });
  }

  function onOtpInput() {
    const v = onlyDigits(el.otpInput.value).slice(0, 6);
    if (el.otpInput.value !== v) el.otpInput.value = v;
    el.otp.classList.remove('is-error');
    if (state.errors.code) setError('code', null);
    renderOtp();
    if (v.length === 6) submitCode();
  }

  function keepCaretAtEnd() {
    const n = el.otpInput.value.length;
    try { el.otpInput.setSelectionRange(n, n); } catch { /* ignore */ }
  }

  async function submitCode(e) {
    if (e) e.preventDefault();
    if (state.busy) return;
    const code = el.otpInput.value;
    if (code.length !== 6) {
      setError('code', 'err_code_len');
      shakeOtp();
      el.otpInput.focus({ preventScroll: true });
      return;
    }
    setError('code', null);
    setInfo(null);
    setBusy(el.verifyBtn, true);
    try {
      const data = await api('/api/otp/verify', { phone: state.phone, code, remember: el.remember.checked });
      state.user = data.user;
      state.isNew = data.isNew;
      state.dev = null;
      goDone();
    } catch (err) {
      el.otpInput.value = '';
      renderOtp();
      switch (err.code) {
        case 'CODE_INVALID': setError('code', 'err_code', { n: err.data.left }); break;
        case 'CODE_EXPIRED': setError('code', 'err_code_expired'); allowResendNow(); break;
        case 'TOO_MANY_ATTEMPTS': setError('code', 'err_attempts'); allowResendNow(); break;
        case 'TOO_MANY_ATTEMPTS':
        case 'RATE_LIMITED':
          setError('code', 'err_rate');
          break;
        case 'USER_NOT_FOUND':
          setError('code', 'err_not_registered', {}, { label: 'signup_link', run: () => setMode('signup') });
          break;
        case 'NETWORK': setError('code', 'err_network'); break;
        case 'NO_BACKEND': setError('code', 'err_no_backend'); break;
        default:
          console.warn('[GYMZAX] Kutilmagan javob:', err.code, err.status);
          setError('code', 'err_generic', { code: err.code });
      }
      shakeOtp();
      buzz();
      el.otpInput.focus({ preventScroll: true });
    } finally {
      setBusy(el.verifyBtn, false);
    }
  }

  async function onResend() {
    if (state.busy) return;
    setError('code', null);
    setInfo(null);
    state.busy = true;
    el.resendBtn.disabled = true;
    try {
      const data = await api('/api/otp/send', {
        mode: state.mode === 'signup' ? 'register' : 'login',
        phone: state.phone,
        firstName: cleanName(el.firstName.value),
        lastName: cleanName(el.lastName.value),
      });
      el.otpInput.value = '';
      renderOtp();
      startTimer(data.cooldown);
      setInfo('code_resent');
      if (data.devCode) {
        state.dev = { phone: state.phone, code: data.devCode };
        showDevCode(data.devCode);
      }
      startWebOtp();
    } catch (err) {
      if (err.code === 'RESEND_WAIT') startTimer(err.data.wait);
      handleSendError(err, 'code');
    } finally {
      state.busy = false;
      el.resendBtn.disabled = false;
    }
  }

  /* Qayta yuborish taymeri */
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function startTimer(sec) {
    stopTimer();
    state.resendAt = Date.now() + Math.max(0, Number(sec) || 0) * 1000;
    tick();
    state.timerId = setInterval(tick, 250);
  }

  function tick() {
    const left = Math.max(0, Math.ceil((state.resendAt - Date.now()) / 1000));
    el.resendTimer.hidden = left === 0;
    el.resendBtn.hidden = left > 0;
    if (left > 0) el.resendTimer.textContent = t('resend_in', { time: fmtTime(left) });
    else stopTimer();
  }

  function stopTimer() {
    clearInterval(state.timerId);
    state.timerId = 0;
  }

  function allowResendNow() {
    state.resendAt = 0;
    tick();
  }

  /* Android Chrome: SMS kelganda kodni o'zi qo'yadi (SMS oxirida "@sayt.uz #123456" qatori bo'lsa) */
  function startWebOtp() {
    stopWebOtp();
    if (!('OTPCredential' in window) || !window.AbortController) return;
    state.webOtp = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: state.webOtp.signal })
      .then((cred) => {
        if (cred && cred.code && state.step === 'code') {
          el.otpInput.value = onlyDigits(cred.code).slice(0, 6);
          renderOtp();
          submitCode();
        }
      })
      .catch(() => { /* bekor qilindi yoki qo'llab-quvvatlanmaydi */ });
  }

  function stopWebOtp() {
    if (state.webOtp) state.webOtp.abort();
    state.webOtp = null;
  }

  /* TEST rejim: kod oynachasi (real SMS ulanganda backend kodni yubormaydi) */
  function showDevCode(code) {
    el.devcodeValue.textContent = code;
    el.devcode.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => el.devcode.classList.add('is-visible')));
  }

  function hideDevCode() {
    el.devcode.classList.remove('is-visible');
    setTimeout(() => {
      if (!el.devcode.classList.contains('is-visible')) el.devcode.hidden = true;
    }, 450);
  }

  /* ---------- 3-qadam: tayyor ---------- */
  function goDone() {
    showStep('done');
    renderDone();
    if (AFTER_LOGIN_URL) setTimeout(() => location.assign(AFTER_LOGIN_URL), 1400);
  }

  function renderDone() {
    const u = state.user;
    if (!u) return;
    el.doneTitle.textContent = '';
    const [a, b = ''] = t('done_title').split('{name}');
    const name = document.createElement('em');
    name.textContent = u.firstName;
    el.doneTitle.append(a, name, b);
    el.doneSub.textContent = t(state.isNew ? 'done_sub_new' : 'done_sub');
    el.avatar.textContent = `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`;
    el.profileName.textContent = `${u.firstName} ${u.lastName}`;
    el.profilePhone.textContent = displayPhone(u.phone);
  }

  async function onLogout() {
    try { await api('/api/logout', {}); } catch { /* baribir chiqamiz */ }
    state.user = null;
    state.dev = null;
    state.phone = '';
    el.otpInput.value = '';
    setMode('signin');
  }

  /* ---------- Hodisalar ---------- */
  function bindEvents() {
    $$('button[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    $$('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

    el.stepPhone.addEventListener('submit', onSendCode);
    el.phone.addEventListener('input', formatPhoneInput);
    el.phone.addEventListener('focus', renderStepper);
    el.phone.addEventListener('blur', renderStepper);
    [['first', el.firstName], ['last', el.lastName]].forEach(([name, input]) => {
      input.addEventListener('input', () => {
        if (state.errors[name]) setError(name, null);
        renderStepper();
      });
    });

    el.stepCode.addEventListener('submit', submitCode);
    el.otpInput.addEventListener('input', onOtpInput);
    el.otpInput.addEventListener('focus', renderOtp);
    el.otpInput.addEventListener('blur', renderOtp);
    ['click', 'focus', 'keyup'].forEach((ev) => el.otpInput.addEventListener(ev, keepCaretAtEnd));
    el.resendBtn.addEventListener('click', onResend);
    el.backBtn.addEventListener('click', () => {
      showStep('phone');
      el.phone.focus({ preventScroll: true });
    });

    el.devcode.addEventListener('click', () => {
      if (state.step !== 'code' || !state.dev) return;
      el.otpInput.value = state.dev.code;
      renderOtp();
      submitCode();
    });

    el.continueBtn.addEventListener('click', () => location.assign(AFTER_LOGIN_URL || '/'));
    el.logoutBtn.addEventListener('click', onLogout);
  }

  /* ---------- Ishga tushirish ---------- */
  async function init() {
    bindEvents();
    setMode('signin');
    applyI18n();

    if (location.protocol === 'file:') {
      showNotice('notice_file');
      return;
    }
    try {
      const data = await api('/api/me');
      if (data.user) {
        state.user = data.user;
        state.isNew = false;
        goDone();
      }
    } catch (err) {
      // Sahifa ochilishi bilanoq aytamiz — foydalanuvchi raqam yozib ovora bo'lmasin
      if (err.code === 'NO_BACKEND') showNotice('err_no_backend');
    }
  }

  init();
})();
