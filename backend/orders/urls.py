
from django.urls import path

from .views import (
    OrderListCreateView,
    OrderDetailView,
    OrderStatusUpdateView,
    CustomerOrderListCreateView,
    CustomerOrderDetailView,
    CustomerOrderCancelAPIView,
    CreateRazorpayOrderAPIView,
    VerifyRazorpayPaymentAPIView,
)

urlpatterns = [
    path("", OrderListCreateView.as_view(), name="order-list-create"),
    path("<int:pk>/", OrderDetailView.as_view(), name="order-detail"),
    path(
        "<int:pk>/status/",
        OrderStatusUpdateView.as_view(),
        name="order-status-update"
    ),

    path(
        "my-orders/",
        CustomerOrderListCreateView.as_view(),
        name="customer-order-list-create"
    ),
    path(
        "my-orders/<int:pk>/",
        CustomerOrderDetailView.as_view(),
        name="customer-order-detail"
    ),
    path(
        "my-orders/<int:pk>/cancel/",
        CustomerOrderCancelAPIView.as_view(),
        name="customer-order-cancel"
    ),

    path(
        "create-payment/",
        CreateRazorpayOrderAPIView.as_view(),
        name="create-razorpay-order"
    ),
    path(
        "verify-payment/",
        VerifyRazorpayPaymentAPIView.as_view(),
        name="verify-razorpay-payment"
    ),
]
