from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SupplierViewSet, SupplierPaymentVoucherViewSet

router = DefaultRouter()
router.register(r'vendors', SupplierViewSet, basename='supplier')
router.register(r'vouchers', SupplierPaymentVoucherViewSet, basename='supplier-voucher')

urlpatterns = [
    path('', include(router.urls)),
]
