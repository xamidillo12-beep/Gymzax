from django.contrib.auth.views import LogoutView
from django.urls import path

from .views import api_me, api_logout, api_otp_send, api_otp_verify, home, login_page


urlpatterns = [
    path('', login_page, name='login'),
    path('login/', login_page),
    path('shop/', home, name='home'),
    path('api/otp/send', api_otp_send, name='api_otp_send'),
    path('api/otp/verify', api_otp_verify, name='api_otp_verify'),
    path('api/me', api_me, name='api_me'),
    path('api/logout', api_logout, name='api_logout'),
    path('logout/', LogoutView.as_view(), name='logout'),
]
