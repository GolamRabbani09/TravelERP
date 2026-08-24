from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import VisaApplication, VisaDocumentChecklist, VisaStatusLog, VisaStatus
from .serializers import (
    VisaApplicationSerializer, VisaDocumentChecklistSerializer,
    VisaStatusLogSerializer
)
from apps.accounts.models import AuditLog
from apps.accounts.permissions import IsStaffUser

DEFAULT_CHECKLISTS = [
    ("Original Passport with 6+ months validity", True),
    ("2 Copies Recent Digital Photos (35x45mm white background)", True),
    ("6-Month Bank Statement & Bank Solvency Certificate", True),
    ("Company NOC / Trade License / Student ID", True),
    ("Confirmed Return Flight Itinerary", False),
    ("Hotel Booking Voucher", False),
    ("Income Tax Return (ITR / TIN) Certificate", False),
]

class VisaApplicationViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = VisaApplicationSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['application_id', 'customer__first_name', 'customer__last_name', 'destination_country']
    ordering_fields = ['created_at', 'embassy_appointment_date', 'status']

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return VisaApplication.objects.filter(customer__user=user).select_related('customer', 'passport', 'assigned_officer')
        
        queryset = VisaApplication.objects.all().select_related('customer', 'passport', 'assigned_officer').prefetch_related('checklist_items', 'status_logs')
        
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)

        country = self.request.query_params.get('country')
        if country:
            queryset = queryset.filter(destination_country__icontains=country)

        assigned_to_me = self.request.query_params.get('assigned_to_me')
        if assigned_to_me == 'true' and (user.is_employee() or user.is_visa_officer()):
            queryset = queryset.filter(assigned_officer=user)

        return queryset

    def perform_create(self, serializer):
        app = serializer.save()
        # Seed standard document checklist
        for doc_name, mandatory in DEFAULT_CHECKLISTS:
            VisaDocumentChecklist.objects.create(
                application=app,
                document_name=doc_name,
                is_mandatory=mandatory
            )
        
        # Initial status log
        VisaStatusLog.objects.create(
            application=app,
            status=app.status,
            updated_by=self.request.user,
            comment="Application opened and document checklist generated."
        )

        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='Visa Management',
            target_id=app.application_id,
            description=f"Created Visa file {app.application_id} for {app.customer.full_name} ({app.destination_country} - {app.get_visa_type_display()})"
        )

    @action(detail=True, methods=['post'], permission_classes=[IsStaffUser])
    def update_stage(self, request, pk=None):
        app = self.get_object()
        new_status = request.data.get('status')
        comment = request.data.get('comment', '')
        appointment_date = request.data.get('appointment_date')
        rejection_reason = request.data.get('rejection_reason')

        if new_status not in VisaStatus.values:
            return Response({'error': 'Invalid visa status'}, status=status.HTTP_400_BAD_REQUEST)

        app.status = new_status
        if appointment_date:
            app.embassy_appointment_date = appointment_date
        if rejection_reason:
            app.rejection_reason = rejection_reason
        app.save()

        VisaStatusLog.objects.create(
            application=app,
            status=new_status,
            updated_by=request.user,
            comment=comment or f"Status transitioned to {app.get_status_display()}"
        )

        AuditLog.objects.create(
            user=request.user,
            action=AuditLog.ActionType.STATUS_CHANGE,
            module='Visa Management',
            target_id=app.application_id,
            description=f"Updated visa status {app.application_id} to {new_status}. Note: {comment}"
        )

        return Response(VisaApplicationSerializer(app).data)


class VisaDocumentChecklistViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = VisaDocumentChecklistSerializer
    queryset = VisaDocumentChecklist.objects.all()


class VisaStatusLogViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = VisaStatusLogSerializer
    queryset = VisaStatusLog.objects.all()
