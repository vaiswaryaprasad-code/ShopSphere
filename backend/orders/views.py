import logging

logger = logging.getLogger(__name__)
import razorpay

from decimal import Decimal, InvalidOperation
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from .models import Order, OrderItem, OrderStatusHistory
from .serializers import OrderSerializer
from store.models import Product


def get_razorpay_client():
    return razorpay.Client(
        auth=(
            settings.RAZORPAY_KEY_ID,
            settings.RAZORPAY_KEY_SECRET
        )
    )


# Admin API - List and create orders
class OrderListCreateView(generics.ListCreateAPIView):
    queryset = Order.objects.all().order_by("-created_at")
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_staff:
            return Order.objects.none()
        return Order.objects.all().order_by("-created_at")

    def perform_create(self, serializer):
        order = serializer.save()

        OrderStatusHistory.objects.create(
            order=order,
            status=order.status,
            changed_by=self.request.user,
            note="Order created by admin"
        )


# Admin API - View order details
class OrderDetailView(generics.RetrieveAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_staff:
            return Order.objects.none()
        return Order.objects.all()


# Admin API - Update order status
class OrderStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"error": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get("status")

        valid_statuses = [
            choice[0] for choice in Order.STATUS_CHOICES
        ]

        if new_status not in valid_statuses:
            return Response(
                {"error": "Invalid order status"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.status != new_status:
            order.status = new_status
            order.save(update_fields=["status"])

            OrderStatusHistory.objects.create(
                order=order,
                status=new_status,
                changed_by=request.user,
                note="Status updated by admin"
            )

        return Response(OrderSerializer(order).data)


# Customer API - List and create own COD orders
class CustomerOrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def create(self, request, *args, **kwargs):
        if request.data.get("payment_method", "COD") == "Online":
            return Response(
                {
                    "error": "Use the Razorpay payment endpoint "
                             "for online orders."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        order = serializer.save(
            user=self.request.user,
            payment_status="Not Required"
        )

        OrderStatusHistory.objects.create(
            order=order,
            status=order.status,
            changed_by=self.request.user,
            note="COD order placed"
        )


# Customer API - View only own order
class CustomerOrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


# Customer API - Cancel own order
class CustomerOrderCancelAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            order = Order.objects.get(
                pk=pk,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.status not in ["Pending", "Processing"]:
            return Response(
                {"error": "This order can no longer be cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payment_status == "Paid":
            return Response(
                {
                    "error": "This order has already been paid. "
                             "Please contact support for a refund."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order.status = "Cancelled"
        order.save(update_fields=["status"])

        OrderStatusHistory.objects.create(
            order=order,
            status="Cancelled",
            changed_by=request.user,
            note="Order cancelled by customer"
        )

        return Response({
            "message": "Order cancelled successfully.",
            "order": OrderSerializer(order).data
        })


# Customer API - Create Razorpay payment order
class CreateRazorpayOrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        customer_name = request.data.get("customer_name", "").strip()
        email = request.data.get("email", "").strip()
        phone = request.data.get("phone", "").strip()
        address = request.data.get("address", "").strip()
        items = request.data.get("items", [])

        if not all([customer_name, email, phone, address]):
            return Response(
                {"error": "Complete delivery information is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not isinstance(items, list) or not items:
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                product_ids = []

                for item in items:
                    product_id = int(item.get("product_id"))
                    quantity = int(item.get("quantity"))

                    if quantity < 1:
                        raise ValueError("Invalid product quantity.")

                    product_ids.append(product_id)

                products = Product.objects.select_for_update().filter(
                    id__in=set(product_ids),
                    is_active=True
                )

                product_map = {
                    product.id: product for product in products
                }

                total = Decimal("0.00")
                validated_items = []

                for item in items:
                    product_id = int(item.get("product_id"))
                    quantity = int(item.get("quantity"))

                    product = product_map.get(product_id)

                    if not product:
                        raise ValueError(
                            f"Product {product_id} is unavailable."
                        )

                    if product.stock < quantity:
                        raise ValueError(
                            f"Insufficient stock for {product.name}."
                        )

                    price = product.price
                    total += price * quantity

                    validated_items.append({
                        "product": product,
                        "quantity": quantity,
                        "price": price
                    })

                if total <= 0:
                    raise ValueError("Invalid order amount.")

                order = Order.objects.create(
                    customer_name=customer_name,
                    email=email,
                    phone=phone,
                    address=address,
                    payment_method="Online",
                    payment_status="Pending",
                    total_amount=total,
                    user=request.user
                )

                for item in validated_items:
                    OrderItem.objects.create(
                        order=order,
                        product_id=item["product"].id,
                        product_name=item["product"].name,
                        price=item["price"],
                        quantity=item["quantity"]
                    )

                OrderStatusHistory.objects.create(
                    order=order,
                    status=order.status,
                    changed_by=request.user,
                    note="Online payment order initiated"
                )

            client = get_razorpay_client()

            razorpay_order = client.order.create({
                "amount": int(total * 100),
                "currency": "INR",
                "receipt": f"shop_{order.id}"
            })

            order.razorpay_order_id = razorpay_order["id"]
            order.save(update_fields=["razorpay_order_id"])

            return Response({
                "message": "Payment order created.",
                "order_id": order.id,
                "razorpay_order_id": razorpay_order["id"],
                "razorpay_key_id": settings.RAZORPAY_KEY_ID,
                "amount": int(total * 100),
                "currency": "INR"
            }, status=status.HTTP_201_CREATED)
        except Exception:
            logger.exception("Razorpay order creation failed")

            if "order" in locals():
                order.delete()

            return Response(
                {"error": "Unable to initiate payment. Please try again."},
                status=status.HTTP_502_BAD_GATEWAY
            )

# Customer API - Verify Razorpay payment
class VerifyRazorpayPaymentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        internal_order_id = request.data.get("order_id")
        razorpay_order_id = request.data.get("razorpay_order_id")
        razorpay_payment_id = request.data.get("razorpay_payment_id")
        razorpay_signature = request.data.get("razorpay_signature")

        if not all([
            internal_order_id,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        ]):
            return Response(
                {"error": "Payment verification details are incomplete."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            order = Order.objects.get(
                id=internal_order_id,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.payment_method != "Online":
            return Response(
                {"error": "This is not an online payment order."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payment_status == "Paid":
            return Response({
                "message": "Payment already verified.",
                "order": OrderSerializer(order).data
            })

        if order.razorpay_order_id != razorpay_order_id:
            return Response(
                {"error": "Razorpay order does not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = get_razorpay_client()

            client.utility.verify_payment_signature({
                "razorpay_order_id": razorpay_order_id,
                "razorpay_payment_id": razorpay_payment_id,
                "razorpay_signature": razorpay_signature
            })

        except Exception:
            return Response(
                {"error": "Payment verification failed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            order = Order.objects.select_for_update().get(
                id=internal_order_id,
                user=request.user
            )

            if order.payment_status == "Paid":
                return Response({
                    "message": "Payment already verified.",
                    "order": OrderSerializer(order).data
                })

            order.payment_status = "Paid"
            order.razorpay_payment_id = razorpay_payment_id
            order.razorpay_signature = razorpay_signature
            order.payment_verified_at = timezone.now()

            order.save(update_fields=[
                "payment_status",
                "razorpay_payment_id",
                "razorpay_signature",
                "payment_verified_at"
            ])

            OrderStatusHistory.objects.create(
                order=order,
                status=order.status,
                changed_by=request.user,
                note="Online payment successfully verified"
            )

        return Response({
            "message": "Payment verified successfully.",
            "order": OrderSerializer(order).data
        })
