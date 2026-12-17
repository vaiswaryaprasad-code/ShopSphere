
from django.contrib import admin
from .models import Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer_name",
        "phone",
        "payment_method",
        "status",
        "total_amount",
        "created_at",
    )

    list_filter = ("status", "payment_method", "created_at")

    search_fields = ("customer_name", "email", "phone")

    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order",
        "product_name",
        "price",
        "quantity",
    )


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order",
        "status",
        "changed_at",
        "changed_by",
        "note",
    )

    list_filter = ("status", "changed_at")

    search_fields = (
        "order__customer_name",
        "order__email",
        "note",
    )

    readonly_fields = (
        "order",
        "status",
        "changed_at",
        "changed_by",
        "note",
    )
