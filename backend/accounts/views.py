
from django.contrib.auth import authenticate
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate

from .serializers import (
    CustomerRegistrationSerializer,
    CustomerProfileSerializer,
    CustomerAddressSerializer
)


class CustomerRegistrationAPIView(generics.CreateAPIView):
    serializer_class = CustomerRegistrationSerializer
    permission_classes = [AllowAny]


class CustomerLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(username=username, password=password)

        if user is not None:
            token, created = Token.objects.get_or_create(user=user)

            return Response({
                "message": "Login successful",
                "token": token.key,
                "username": user.username
            })

        return Response(
            {"error": "Invalid username or password"},
            status=status.HTTP_401_UNAUTHORIZED
        )


class CustomerProfileAPIView(generics.RetrieveUpdateAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        from .models import CustomerProfile

        profile, created = CustomerProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile


class CustomerLogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()

        return Response({
            "message": "Logout successful"
        })


from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

class ChangePasswordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response(
                {"error": "Both passwords are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.check_password(old_password):
            return Response(
                {"error": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            validate_password(new_password, user)
        except ValidationError as errors:
            return Response(
                {"error": list(errors.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        return Response({"message": "Password changed successfully."})
    
    
from .models import CustomerAddress


class CustomerAddressListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CustomerAddress.objects.filter(
            user=self.request.user
        ).order_by("-is_default", "-created_at")

    def perform_create(self, serializer):
        if serializer.validated_data.get("is_default", False):
            CustomerAddress.objects.filter(
                user=self.request.user
            ).update(is_default=False)

        serializer.save(user=self.request.user)


class CustomerAddressDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CustomerAddress.objects.filter(
            user=self.request.user
        )

    def perform_update(self, serializer):
        if serializer.validated_data.get("is_default", False):
            CustomerAddress.objects.filter(
                user=self.request.user
            ).exclude(pk=self.get_object().pk).update(is_default=False)

        serializer.save()

class AdminLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(
            username=username,
            password=password
        )

        if user is None:
            return Response(
                {"error": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active or not user.is_staff:
            return Response(
                {"error": "You are not authorized as an administrator."},
                status=status.HTTP_403_FORBIDDEN
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Admin login successful.",
            "token": token.key,
            "username": user.username
        })
