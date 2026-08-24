import uuid
from django.db import models
from django.conf import settings

class TransactionType(models.TextChoices):
    CUSTOMER_PAYMENT = 'CUSTOMER_PAYMENT', 'Customer Booking Payment'
    SUPPLIER_PAYMENT = 'SUPPLIER_PAYMENT', 'Supplier / Vendor Payment'
    OFFICE_EXPENSE = 'OFFICE_EXPENSE', 'General Office Expense'
    VISA_FEE_EXPENSE = 'VISA_FEE_EXPENSE', 'Embassy Visa Fee Expense'
    REFUND_PAYOUT = 'REFUND_PAYOUT', 'Refund Payout to Customer'
    SALARY_PAYOUT = 'SALARY_PAYOUT', 'Staff Salary Disbursement'
    COMMISSION_PAYOUT = 'COMMISSION_PAYOUT', 'Agent Commission Payout'
    OTHER_INCOME = 'OTHER_INCOME', 'Other Miscellaneous Income'

class PaymentCategory(models.TextChoices):
    INCOME = 'INCOME', 'Income (+)'
    EXPENSE = 'EXPENSE', 'Expense (-)'

class ExpenseCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class AccountTransaction(models.Model):
    class PaymentMethod(models.TextChoices):
        CASH = 'CASH', 'Cash'
        BANK_TRANSFER = 'BANK_TRANSFER', 'Bank Transfer'
        CREDIT_CARD = 'CREDIT_CARD', 'Credit Card / POS'
        MOBILE_BANKING = 'MOBILE_BANKING', 'bKash / Nagad / Rocket'
        CHEQUE = 'CHEQUE', 'Bank Cheque'

    voucher_number = models.CharField(max_length=50, unique=True, blank=True)
    transaction_type = models.CharField(max_length=40, choices=TransactionType.choices)
    category = models.CharField(max_length=10, choices=PaymentCategory.choices, default=PaymentCategory.INCOME)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=30, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    account_head = models.CharField(max_length=150, help_text="e.g., Tour Sales, Office Rent, Emirates Ticket Cost")
    party_name = models.CharField(max_length=150, blank=True, null=True, help_text="Customer or Supplier/Vendor Name")
    reference_id = models.CharField(max_length=100, blank=True, null=True, help_text="e.g. BK-1234, INV-5678, SUP-890")
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='recorded_transactions')
    transaction_date = models.DateField()
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-transaction_date', '-created_at']

    def save(self, *args, **kwargs):
        if not self.voucher_number:
            random_suffix = uuid.uuid4().hex[:6].upper()
            prefix = "TRX-INC" if self.category == PaymentCategory.INCOME else "TRX-EXP"
            self.voucher_number = f"{prefix}-{random_suffix}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.voucher_number} [{self.category}] ${self.amount} - {self.account_head}"


class ExpenseItem(models.Model):
    category = models.ForeignKey(ExpenseCategory, on_delete=models.SET_NULL, null=True, related_name='expenses')
    title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    expense_date = models.DateField()
    payment_method = models.CharField(max_length=30, choices=AccountTransaction.PaymentMethod.choices, default=AccountTransaction.PaymentMethod.CASH)
    vendor_payee = models.CharField(max_length=150, blank=True, null=True)
    receipt_file = models.FileField(upload_to='expense_receipts/', blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-expense_date', '-created_at']

    def __str__(self):
        return f"{self.title}: ${self.amount} ({self.expense_date})"
