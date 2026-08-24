from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CustomerViewSet, PassportDetailViewSet,
    CustomerCommunicationViewSet, CustomerDocumentViewSet
)

router = DefaultRouter()
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'passports', PassportDetailViewSet, basename='passport')
router.register(r'communications', CustomerCommunicationViewSet, basename='communication')
router.register(r'documents', CustomerDocumentViewSet, basename='document')

urlpatterns = [
    path('', include(router.urls)),
]
