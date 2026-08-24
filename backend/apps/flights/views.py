from rest_framework import viewsets, permissions, filters
from .models import Airline, FlightBookingDetail
from .serializers import AirlineSerializer, FlightBookingDetailSerializer
from apps.accounts.permissions import IsStaffUser

class AirlineViewSet(viewsets.ModelViewSet):
    queryset = Airline.objects.all()
    serializer_class = AirlineSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'code']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsStaffUser()]


class FlightBookingDetailViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FlightBookingDetailSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['pnr_number', 'flight_number', 'origin_airport', 'destination_airport', 'e_ticket_number']
    ordering_fields = ['departure_time', 'created_at']

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return FlightBookingDetail.objects.filter(booking__customer__user=user).select_related('airline', 'booking')
        return FlightBookingDetail.objects.all().select_related('airline', 'booking')
