from rest_framework import serializers
from .models import Airline, FlightBookingDetail

class AirlineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Airline
        fields = '__all__'


class FlightBookingDetailSerializer(serializers.ModelSerializer):
    airline_name = serializers.CharField(source='airline.name', read_only=True)
    airline_code = serializers.CharField(source='airline.code', read_only=True)
    airline_logo = serializers.CharField(source='airline.logo_url', read_only=True)
    cabin_class_display = serializers.CharField(source='get_cabin_class_display', read_only=True)
    ticket_status_display = serializers.CharField(source='get_ticket_status_display', read_only=True)

    class Meta:
        model = FlightBookingDetail
        fields = '__all__'
