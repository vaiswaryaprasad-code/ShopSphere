
from django.urls import path
from .views import AdminLoginAPIView

from .views import (
    CustomerRegistrationAPIView,
    CustomerLoginAPIView,
    CustomerProfileAPIView,
    CustomerLogoutAPIView,
    ChangePasswordAPIView,
    CustomerAddressListCreateAPIView,
    CustomerAddressDetailAPIView
)
urlpatterns = [
    path("register/", CustomerRegistrationAPIView.as_view(), name="customer-register"),
    path("login/", CustomerLoginAPIView.as_view(), name="customer-login"),
    path("profile/", CustomerProfileAPIView.as_view(), name="customer-profile"),
    path("logout/", CustomerLogoutAPIView.as_view(), name="customer-logout"),
    path("change-password/", ChangePasswordAPIView.as_view(), name="change-password"),
    path("addresses/", CustomerAddressListCreateAPIView.as_view(), name="customer-address-list"),
   path("addresses/<int:pk>/", CustomerAddressDetailAPIView.as_view(), name="customer-address-detail"),
   path("admin/login/", AdminLoginAPIView.as_view(), name="admin-login"),
]
