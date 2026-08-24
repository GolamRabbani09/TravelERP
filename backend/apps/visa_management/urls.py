from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    VisaApplicationViewSet, VisaDocumentChecklistViewSet,
    VisaStatusLogViewSet
)

router = DefaultRouter()
router.register(r'applications', VisaApplicationViewSet, basename='visa-application')
router.register(r'checklists', VisaDocumentChecklistViewSet, basename='visa-checklist')
router.register(r'logs', VisaStatusLogViewSet, basename='visa-log')

urlpatterns = [
    path('', include(router.urls)),
]
