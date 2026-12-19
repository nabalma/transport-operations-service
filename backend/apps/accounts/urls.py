from django.urls import path

from .views import CsrfCookieView, CurrentUserView

urlpatterns = [
    path("csrf/", CsrfCookieView.as_view(), name="csrf-cookie"),
    path("me/", CurrentUserView.as_view(), name="current-user"),
]