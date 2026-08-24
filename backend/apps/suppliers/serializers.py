from rest_framework import serializers
from .models import Supplier, SupplierPaymentVoucher

class SupplierPaymentVoucherSerializer(serializers.ModelSerializer):
    issued_by_name = serializers.CharField(source='issued_by.get_full_name', read_only=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)

    class Meta:
        model = SupplierPaymentVoucher
        fields = '__all__'


class SupplierSerializer(serializers.ModelSerializer):
    vouchers = SupplierPaymentVoucherSerializer(many=True, read_only=True)
    supplier_type_display = serializers.CharField(source='get_supplier_type_display', read_only=True)

    class Meta:
        model = Supplier
        fields = '__all__'
