
from django.urls import path
from .views import (
    CategoryListAPIView,
    AdminCategoryListCreateAPIView,
    AdminCategoryDetailAPIView,
    ProductListAPIView,
    ProductDetailAPIView,
    ProductReviewListCreateAPIView,
    ProductReviewDetailAPIView,
    ProductReviewSummaryAPIView,
    AdminProductListCreateAPIView,
    AdminProductDetailAPIView,
    AdminDashboardAPIView
)

urlpatterns = [
    # Customer category API
    path('categories/', CategoryListAPIView.as_view(), name='category-list'),

    # Admin category APIs
    path('admin/categories/', AdminCategoryListCreateAPIView.as_view(), name='admin-category-list-create'),
    path('admin/categories/<int:pk>/', AdminCategoryDetailAPIView.as_view(), name='admin-category-detail'),

    # Customer product APIs
    path('products/', ProductListAPIView.as_view(), name='product-list'),
    path('products/<slug:slug>/', ProductDetailAPIView.as_view(), name='product-detail'),

    # Customer product review APIs
    path(
        'products/<int:product_id>/reviews/',
        ProductReviewListCreateAPIView.as_view(),
        name='product-review-list-create'
    ),
    path(
        'products/<int:product_id>/reviews/summary/',
        ProductReviewSummaryAPIView.as_view(),
        name='product-review-summary'
    ),
    path(
        'products/<int:product_id>/reviews/<int:pk>/',
        ProductReviewDetailAPIView.as_view(),
        name='product-review-detail'
    ),

    # Admin product APIs
    path('admin/products/', AdminProductListCreateAPIView.as_view(), name='admin-product-list-create'),
    path('admin/products/<int:pk>/', AdminProductDetailAPIView.as_view(), name='admin-product-detail'),
    path('admin/dashboard/', AdminDashboardAPIView.as_view(), name='admin-dashboard'),
]
