import uuid
from django.db import models
from django.conf import settings

class SupplierType(models.TextChoices):
    AIRLINE = 'AIRLINE', 'Airline Partner'
    HOTEL_CHAIN = 'HOTEL_CHAIN', 'Hotel & Resort Partner'
    TRANSPORT_COMPANY = 'TRANSPORT_COMPANY', 'Transport & Coach Provider'
    VISA_AGENT = 'VISA_AGENT', 'Visa Processing Partner / DMC'
    LOCAL_DMC = 'LOCAL_DMC', 'Destination Management Company (DMC)'
    TRAVEL_INSURANCE = 'TRAVEL_INSURANCE', 'Travel Insurance Provider'

class Supplier(models.Model):
    name = models.CharField(max_length=200)
    supplier_type = models.CharField(max_length=40, choices=SupplierType.choices, default=SupplierType.HOTEL_CHAIN)
    contact_person = models.CharField(max_length=100, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=30)
    address = models.TextField(blank=True, null=True)
    country = models.CharField(max_length=100, default='Bangladesh')
    credit_limit = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    payable_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    payment_terms = models.CharField(max_length=100, default='Net 15 Days')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.get_supplier_type_display()})"


class SupplierPaymentVoucher(models.Model):
    voucher_number = models.CharField(max_length=50, unique=True, blank=True)
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, related_name='vouchers')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=30, default='BANK_TRANSFER')
    transaction_reference = models.CharField(max_length=100, blank=True, null=True)
    issued_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    payment_date = models.DateField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.voucher_number:
            random_suffix = uuid.uuid4().hex[:6].upper()
            self.voucher_number = f"VCH-SUP-{random_suffix}"
        super().save(*args, **kwargs)
        # Deduct from payable balance
        self.supplier.payable_balance = max(0, self.supplier.payable_balance - self.amount)
        self.supplier.save()

    def __str__(self):
        return f"{self.voucher_number}: ${self.amount} -> {self.supplier.name}"
