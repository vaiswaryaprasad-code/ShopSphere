
from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory
from store.models import Product


class OrderItemSerializer(serializers.ModelSerializer):
    product_image = serializers.SerializerMethodField()
    product_category = serializers.SerializerMethodField()
    product_description = serializers.SerializerMethodField()
    product_sku = serializers.SerializerMethodField()

    def get_product(self, obj):
        if not hasattr(self, "_product_cache"):
            self._product_cache = {}

        if obj.product_id not in self._product_cache:
            self._product_cache[obj.product_id] = (
                Product.objects.select_related("category")
                .filter(id=obj.product_id)
                .first()
            )

        return self._product_cache[obj.product_id]

    def get_product_image(self, obj):
        product = self.get_product(obj)

        if product and product.image:
            request = self.context.get("request")
            image_url = product.image.url

            if request:
                return request.build_absolute_uri(image_url)

            return image_url

        return None

    def get_product_category(self, obj):
        product = self.get_product(obj)

        if product and product.category:
            return product.category.name

        return None

    def get_product_description(self, obj):
        product = self.get_product(obj)
        return product.description if product else None

    def get_product_sku(self, obj):
        product = self.get_product(obj)
        return product.sku if product else None

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product_id",
            "product_name",
            "product_image",
            "product_category",
            "product_description",
            "product_sku",
            "price",
            "quantity",
        ]


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by = serializers.SerializerMethodField()

    class Meta:
        model = OrderStatusHistory
        fields = [
            "id",
            "status",
            "changed_at",
            "changed_by",
            "note",
        ]

    def get_changed_by(self, obj):
        if obj.changed_by:
            return obj.changed_by.username

        return "System"


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_history = OrderStatusHistorySerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "customer_name",
            "email",
            "phone",
            "address",
            "payment_method",
            "status",
            "total_amount",
            "created_at",
            "items",
            "status_history",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_at",
            "status_history",
        ]

    def create(self, validated_data):
        items_data = validated_data.pop("items")

        order = Order.objects.create(**validated_data)

        for item_data in items_data:
            OrderItem.objects.create(
                order=order,
                **item_data
            )

        return order
