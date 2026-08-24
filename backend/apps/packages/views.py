from rest_framework import viewsets, permissions, filters
from .models import TourPackage, ItineraryDay, PackagePricingTier
from .serializers import TourPackageSerializer, ItineraryDaySerializer, PackagePricingTierSerializer
from apps.accounts.permissions import IsStaffUser

class TourPackageViewSet(viewsets.ModelViewSet):
    queryset = TourPackage.objects.all().prefetch_related('itinerary_days', 'pricing_tiers')
    serializer_class = TourPackageSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'package_code', 'destination', 'country']
    ordering_fields = ['base_price', 'start_date', 'created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsStaffUser()]


class ItineraryDayViewSet(viewsets.ModelViewSet):
    queryset = ItineraryDay.objects.all()
    serializer_class = ItineraryDaySerializer
    permission_classes = [IsStaffUser]


class PackagePricingTierViewSet(viewsets.ModelViewSet):
    queryset = PackagePricingTier.objects.all()
    serializer_class = PackagePricingTierSerializer
    permission_classes = [IsStaffUser]
