
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import PermissionDenied

from .models import Category, Product, ProductReview
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    ProductReviewSerializer
)

from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncMonth

from orders.models import Order


# ADMIN PERMISSION CHECK
class IsStaffAdmin(IsAuthenticated):
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.is_staff
        )


# CUSTOMER CATEGORY LIST
class CategoryListAPIView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


# ADMIN CATEGORY CRUD
class AdminCategoryListCreateAPIView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffAdmin]


class AdminCategoryDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffAdmin]


# CUSTOMER PRODUCT LIST
class ProductListAPIView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(
            is_active=True,
            category__is_active=True
        )

        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')

        if category:
            queryset = queryset.filter(category__slug=category)

        if search:
            queryset = queryset.filter(name__icontains=search)

        return queryset


# CUSTOMER PRODUCT DETAILS
class ProductDetailAPIView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductSerializer
    lookup_field = 'slug'
    permission_classes = [AllowAny]


# CUSTOMER PRODUCT REVIEWS
class ProductReviewListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = ProductReviewSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        return ProductReview.objects.filter(
            product_id=self.kwargs['product_id']
        ).select_related('user')

    def perform_create(self, serializer):
        product = generics.get_object_or_404(
            Product,
            id=self.kwargs['product_id'],
            is_active=True
        )

        if ProductReview.objects.filter(
            product=product,
            user=self.request.user
        ).exists():
            raise PermissionDenied(
                "You have already reviewed this product. You can edit your existing review."
            )

        serializer.save(
            product=product,
            user=self.request.user
        )


# CUSTOMER EDIT OR DELETE OWN REVIEW
class ProductReviewDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ProductReview.objects.filter(
            product_id=self.kwargs['product_id'],
            user=self.request.user
        ).select_related('user')

    def perform_update(self, serializer):
        serializer.save(
            product_id=self.kwargs['product_id'],
            user=self.request.user
        )


# PRODUCT REVIEW SUMMARY
class ProductReviewSummaryAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, product_id):
        reviews = ProductReview.objects.filter(
            product_id=product_id
        )

        summary = reviews.aggregate(
            average_rating=Avg('rating'),
            total_reviews=Count('id')
        )

        rating_breakdown = {
            str(star): reviews.filter(rating=star).count()
            for star in range(5, 0, -1)
        }

        return Response({
            'average_rating': round(
                summary['average_rating'] or 0, 1
            ),
            'total_reviews': summary['total_reviews'],
            'rating_breakdown': rating_breakdown
        })


# ADMIN PRODUCT CRUD
class AdminProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [IsStaffAdmin]


class AdminProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsStaffAdmin]


# ADMIN DASHBOARD
class AdminDashboardAPIView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):

        total_products = Product.objects.count()
        total_orders = Order.objects.count()

        # LOW STOCK PRODUCTS
        low_stock_products = list(
            Product.objects.filter(
                is_active=True,
                stock__lte=5
            )
            .values('id', 'name', 'stock')
            .order_by('stock')[:5]
        )

        # ORDER STATUS OVERVIEW
        order_status = list(
            Order.objects.values('status')
            .annotate(count=Count('id'))
            .order_by('status')
        )

        # TOTAL CUSTOMERS
        total_customers = (
            Order.objects.values('email')
            .distinct()
            .count()
        )

        # TOTAL DELIVERED SALES
        total_sales = (
            Order.objects.filter(status='Delivered')
            .aggregate(total=Sum('total_amount'))['total'] or 0
        )

        # MONTHLY SALES
        monthly_sales = (
            Order.objects.filter(status='Delivered')
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(total=Sum('total_amount'))
            .order_by('month')
        )

        monthly_sales = [
            {
                'month': item['month'].strftime('%b %Y'),
                'sales': float(item['total'])
            }
            for item in monthly_sales
        ]

        # RECENT ORDERS
        recent_orders = list(
            Order.objects.order_by('-created_at')
            .values(
                'id',
                'customer_name',
                'total_amount',
                'status',
                'created_at'
            )[:5]
        )

        return Response({
            'total_sales': float(total_sales),
            'total_orders': total_orders,
            'total_products': total_products,
            'total_customers': total_customers,
            'monthly_sales': monthly_sales,
            'order_status': order_status,
            'recent_orders': recent_orders,
            'low_stock_products': low_stock_products
        })
