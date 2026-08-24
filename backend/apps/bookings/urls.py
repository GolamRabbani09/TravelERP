from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BookingViewSet, PassengerDetailViewSet,
    BookingInvoiceViewSet, BookingPaymentViewSet
)

router = DefaultRouter()
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'passengers', PassengerDetailViewSet, basename='passenger')
router.register(r'invoices', BookingInvoiceViewSet, basename='invoice')
router.register(r'payments', BookingPaymentViewSet, basename='payment')

urlpatterns = [
    path('', include(router.urls)),
]
