import json

from django.contrib.auth import get_user_model
from django.test import Client, TestCase, override_settings
from django.urls import reverse


class AuthenticationTests(TestCase):
    def test_login_page_loads_with_static_assets(self):
        response = self.client.get(reverse('login'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, '/static/css/login.css')
        self.assertContains(response, '/static/js/login.js')

    @override_settings(DEBUG=True)
    def test_otp_login_creates_authenticated_session(self):
        phone = '+998901234567'
        get_user_model().objects.create_user(
            username=phone,
            first_name='Test',
            last_name='User',
            password=None,
        )
        client = Client(enforce_csrf_checks=True)
        client.get(reverse('login'))
        csrf_token = client.cookies['csrftoken'].value
        send = client.post(
            reverse('api_otp_send'),
            data=json.dumps({'mode': 'login', 'phone': phone}),
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(send.status_code, 200)
        code = send.json()['devCode']

        verify = client.post(
            reverse('api_otp_verify'),
            data=json.dumps({'phone': phone, 'code': code, 'remember': True}),
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(verify.status_code, 200)
        self.assertEqual(verify.json()['user']['phone'], phone)
        self.assertEqual(client.get(reverse('api_me')).json()['user']['phone'], phone)
        csrf_token = client.cookies['csrftoken'].value
        logout = client.post(
            reverse('api_logout'),
            data='{}',
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(logout.status_code, 200)
        self.assertIsNone(client.get(reverse('api_me')).json()['user'])

    def test_registration_rejects_reused_phone(self):
        phone = '+998901234567'
        get_user_model().objects.create_user(username=phone, password=None)
        response = self.client.post(
            reverse('api_otp_send'),
            data=json.dumps({
                'mode': 'register',
                'phone': phone,
                'firstName': 'Test',
                'lastName': 'User',
            }),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()['error'], 'USER_EXISTS')

    @override_settings(DEBUG=True)
    def test_registration_creates_account_and_session(self):
        client = Client(enforce_csrf_checks=True)
        client.get(reverse('login'))
        csrf_token = client.cookies['csrftoken'].value
        send = client.post(
            reverse('api_otp_send'),
            data=json.dumps({
                'mode': 'register',
                'phone': '901234567',
                'firstName': 'Ali',
                'lastName': 'Valiyev',
            }),
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(send.status_code, 200)
        verify = client.post(
            reverse('api_otp_verify'),
            data=json.dumps({
                'phone': '901234567',
                'code': send.json()['devCode'],
            }),
            content_type='application/json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(verify.status_code, 201)
        self.assertTrue(verify.json()['isNew'])
        self.assertEqual(verify.json()['user']['phone'], '+998901234567')
        self.assertEqual(client.get(reverse('home')).status_code, 200)
