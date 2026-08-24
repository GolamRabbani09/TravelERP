from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TourPackageViewSet, ItineraryDayViewSet, PackagePricingTierViewSet

router = DefaultRouter()
router.register(r'packages', TourPackageViewSet, basename='package')
router.register(r'itineraries', ItineraryDayViewSet, basename='itinerary')
router.register(r'pricing-tiers', PackagePricingTierViewSet, basename='pricing-tier')

urlpatterns = [
    path('', include(router.urls)),
]
