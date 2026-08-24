from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AirlineViewSet, FlightBookingDetailViewSet

router = DefaultRouter()
router.register(r'airlines', AirlineViewSet, basename='airline')
router.register(r'flight-bookings', FlightBookingDetailViewSet, basename='flight-booking')

urlpatterns = [
    path('', include(router.urls)),
]
