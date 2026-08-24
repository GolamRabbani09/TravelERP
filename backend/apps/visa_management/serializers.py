from rest_framework import serializers
from .models import VisaApplication, VisaDocumentChecklist, VisaStatusLog

class VisaDocumentChecklistSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisaDocumentChecklist
        fields = '__all__'


class VisaStatusLogSerializer(serializers.ModelSerializer):
    updated_by_name = serializers.CharField(source='updated_by.get_full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = VisaStatusLog
        fields = '__all__'


class VisaApplicationSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    assigned_officer_name = serializers.CharField(source='assigned_officer.get_full_name', read_only=True)
    checklist_items = VisaDocumentChecklistSerializer(many=True, read_only=True)
    status_logs = VisaStatusLogSerializer(many=True, read_only=True)
    visa_type_display = serializers.CharField(source='get_visa_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = VisaApplication
        fields = [
            'id', 'application_id', 'customer', 'customer_name', 'customer_phone',
            'customer_email', 'passport', 'destination_country', 'visa_type',
            'visa_type_display', 'assigned_officer', 'assigned_officer_name',
            'status', 'status_display', 'embassy_appointment_date', 'submission_date',
            'decision_date', 'expiry_date', 'service_fee', 'embassy_fee', 'total_fee',
            'rejection_reason', 'notes', 'checklist_items', 'status_logs',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'application_id', 'total_fee', 'created_at', 'updated_at']
