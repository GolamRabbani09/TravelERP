from rest_framework import serializers
from .models import TourPackage, ItineraryDay, PackagePricingTier

class ItineraryDaySerializer(serializers.ModelSerializer):
    class Meta:
        model = ItineraryDay
        fields = '__all__'


class PackagePricingTierSerializer(serializers.ModelSerializer):
    class Meta:
        model = PackagePricingTier
        fields = '__all__'


class TourPackageSerializer(serializers.ModelSerializer):
    itinerary_days = ItineraryDaySerializer(many=True, read_only=True)
    pricing_tiers = PackagePricingTierSerializer(many=True, read_only=True)
    available_seats = serializers.ReadOnlyField()

    class Meta:
        model = TourPackage
        fields = [
            'id', 'title', 'package_code', 'destination', 'country',
            'duration_days', 'duration_nights', 'base_price', 'discount_price',
            'total_seats', 'booked_seats', 'available_seats', 'start_date',
            'end_date', 'image_url', 'image', 'overview', 'inclusions',
            'exclusions', 'hotel_details', 'transport_details', 'is_active',
            'is_featured', 'itinerary_days', 'pricing_tiers', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
