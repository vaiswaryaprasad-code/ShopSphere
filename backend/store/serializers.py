
from rest_framework import serializers
from .models import Category, Product, ProductReview


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Product
        fields = '__all__'


class ProductReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product',
            'user',
            'customer_name',
            'rating',
            'comment',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id',
            'product',
            'user',
            'customer_name',
            'created_at',
            'updated_at'
        ]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5 stars."
            )
        return value
