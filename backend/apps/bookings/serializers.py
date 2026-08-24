from rest_framework import serializers
from .models import Booking, PassengerDetail, BookingInvoice, BookingPayment
from apps.crm.serializers import CustomerSerializer
from apps.packages.serializers import TourPackageSerializer

class PassengerDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = PassengerDetail
        fields = '__all__'


class BookingPaymentSerializer(serializers.ModelSerializer):
    received_by_name = serializers.CharField(source='received_by.get_full_name', read_only=True)

    class Meta:
        model = BookingPayment
        fields = '__all__'


class BookingInvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingInvoice
        fields = '__all__'


class BookingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    assigned_agent_name = serializers.CharField(source='assigned_agent.get_full_name', read_only=True)
    tour_package_title = serializers.CharField(source='tour_package.title', read_only=True)
    passengers = PassengerDetailSerializer(many=True, read_only=True)
    payments = BookingPaymentSerializer(many=True, read_only=True)
    invoice = BookingInvoiceSerializer(read_only=True)
    booking_type_display = serializers.CharField(source='get_booking_type_display', read_only=True)
    booking_status_display = serializers.CharField(source='get_booking_status_display', read_only=True)
    payment_status_display = serializers.CharField(source='get_payment_status_display', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'booking_reference', 'customer', 'customer_name', 'customer_phone',
            'customer_email', 'booking_type', 'booking_type_display', 'tour_package',
            'tour_package_title', 'assigned_agent', 'assigned_agent_name', 'travel_date',
            'return_date', 'number_of_passengers', 'total_amount', 'discount_amount',
            'net_amount', 'paid_amount', 'due_amount', 'payment_status', 'payment_status_display',
            'booking_status', 'booking_status_display', 'destination', 'hotel_name',
            'flight_pnr', 'notes', 'passengers', 'payments', 'invoice', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'booking_reference', 'net_amount', 'due_amount', 'created_at', 'updated_at']
