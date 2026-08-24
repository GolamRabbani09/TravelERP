from rest_framework import viewsets, permissions, filters
from django.db.models import Q
from .models import Customer, PassportDetail, CustomerCommunication, CustomerDocument
from .serializers import (
    CustomerSerializer, PassportDetailSerializer,
    CustomerCommunicationSerializer, CustomerDocumentSerializer
)
from apps.accounts.models import AuditLog, UserRole
from apps.accounts.permissions import IsStaffUser

class CustomerViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CustomerSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'phone', 'email', 'passport_number', 'nid_number']
    ordering_fields = ['created_at', 'first_name', 'last_name']

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return Customer.objects.filter(user=user)
        
        queryset = Customer.objects.all().select_related('assigned_agent', 'user').prefetch_related('passports')
        
        # Filter assigned only if requested or if employee only
        assigned_to_me = self.request.query_params.get('assigned_to_me')
        if assigned_to_me == 'true' and user.is_employee():
            queryset = queryset.filter(assigned_agent=user)

        customer_type = self.request.query_params.get('customer_type')
        if customer_type:
            queryset = queryset.filter(customer_type=customer_type)

        return queryset

    def perform_create(self, serializer):
        customer = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='CRM',
            target_id=str(customer.id),
            description=f"Added customer profile for {customer.full_name} ({customer.phone})"
        )

    def perform_update(self, serializer):
        customer = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.UPDATE,
            module='CRM',
            target_id=str(customer.id),
            description=f"Updated customer profile for {customer.full_name}"
        )


class PassportDetailViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PassportDetailSerializer
    queryset = PassportDetail.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return PassportDetail.objects.filter(customer__user=user)
        customer_id = self.request.query_params.get('customer_id')
        if customer_id:
            return PassportDetail.objects.filter(customer_id=customer_id)
        return PassportDetail.objects.all()


class CustomerCommunicationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = CustomerCommunicationSerializer
    queryset = CustomerCommunication.objects.all()

    def perform_create(self, serializer):
        serializer.save(agent=self.request.user)


class CustomerDocumentViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CustomerDocumentSerializer
    queryset = CustomerDocument.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return CustomerDocument.objects.filter(customer__user=user)
        customer_id = self.request.query_params.get('customer_id')
        if customer_id:
            return CustomerDocument.objects.filter(customer_id=customer_id)
        return CustomerDocument.objects.all()
