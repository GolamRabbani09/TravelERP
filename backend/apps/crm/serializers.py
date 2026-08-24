from rest_framework import serializers
from .models import Customer, PassportDetail, CustomerCommunication, CustomerDocument

class PassportDetailSerializer(serializers.ModelSerializer):
    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = PassportDetail
        fields = '__all__'


class CustomerCommunicationSerializer(serializers.ModelSerializer):
    agent_name = serializers.CharField(source='agent.get_full_name', read_only=True)

    class Meta:
        model = CustomerCommunication
        fields = '__all__'


class CustomerDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerDocument
        fields = '__all__'


class CustomerSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    assigned_agent_name = serializers.CharField(source='assigned_agent.get_full_name', read_only=True)
    passports = PassportDetailSerializer(many=True, read_only=True)
    communications = CustomerCommunicationSerializer(many=True, read_only=True)
    documents = CustomerDocumentSerializer(many=True, read_only=True)
    total_bookings_count = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = [
            'id', 'user', 'first_name', 'last_name', 'full_name', 'email', 'phone',
            'alt_phone', 'gender', 'date_of_birth', 'address', 'city', 'country',
            'nationality', 'passport_number', 'nid_number', 'customer_type',
            'lead_source', 'assigned_agent', 'assigned_agent_name', 'notes',
            'passports', 'communications', 'documents', 'total_bookings_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_total_bookings_count(self, obj):
        if hasattr(obj, 'bookings'):
            return obj.bookings.count()
        return 0
