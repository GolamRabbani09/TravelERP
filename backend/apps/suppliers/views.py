from rest_framework import viewsets, permissions, filters
from .models import Supplier, SupplierPaymentVoucher
from .serializers import SupplierSerializer, SupplierPaymentVoucherSerializer
from apps.accounts.permissions import IsStaffUser, HasFinancialAccess
from apps.accounts.models import AuditLog

class SupplierViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = SupplierSerializer
    queryset = Supplier.objects.all().prefetch_related('vouchers')
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'contact_person', 'email', 'phone']
    ordering_fields = ['name', 'payable_balance', 'created_at']

    def perform_create(self, serializer):
        supplier = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='Suppliers',
            target_id=str(supplier.id),
            description=f"Created vendor profile {supplier.name} ({supplier.supplier_type})"
        )


class SupplierPaymentVoucherViewSet(viewsets.ModelViewSet):
    permission_classes = [HasFinancialAccess]
    serializer_class = SupplierPaymentVoucherSerializer
    queryset = SupplierPaymentVoucher.objects.all().select_related('supplier', 'issued_by')

    def perform_create(self, serializer):
        voucher = serializer.save(issued_by=self.request.user)
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='Suppliers',
            target_id=voucher.voucher_number,
            description=f"Disbursed supplier payment of ${voucher.amount} to {voucher.supplier.name}"
        )
