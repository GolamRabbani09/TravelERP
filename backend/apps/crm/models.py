from django.db import models
from django.conf import settings

class CustomerType(models.TextChoices):
    INDIVIDUAL = 'INDIVIDUAL', 'Individual'
    CORPORATE = 'CORPORATE', 'Corporate'
    VIP = 'VIP', 'VIP'

class LeadSource(models.TextChoices):
    WALK_IN = 'WALK_IN', 'Walk In'
    WEBSITE = 'WEBSITE', 'Website Inquiry'
    FACEBOOK = 'FACEBOOK', 'Social Media'
    REFERRAL = 'REFERRAL', 'Referral'
    PHONE = 'PHONE', 'Phone Call'

class Customer(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='customer_profile'
    )
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=30)
    alt_phone = models.CharField(max_length=30, blank=True, null=True)
    gender = models.CharField(max_length=10, choices=[('MALE', 'Male'), ('FEMALE', 'Female'), ('OTHER', 'Other')], default='MALE')
    date_of_birth = models.DateField(null=True, blank=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, default='Dhaka')
    country = models.CharField(max_length=100, default='Bangladesh')
    nationality = models.CharField(max_length=100, default='Bangladeshi')
    passport_number = models.CharField(max_length=50, blank=True, null=True)
    nid_number = models.CharField(max_length=50, blank=True, null=True)
    customer_type = models.CharField(max_length=20, choices=CustomerType.choices, default=CustomerType.INDIVIDUAL)
    lead_source = models.CharField(max_length=20, choices=LeadSource.choices, default=LeadSource.WALK_IN)
    assigned_agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_customers'
    )
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} ({self.phone})"


class PassportDetail(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='passports')
    passport_number = models.CharField(max_length=50)
    surname = models.CharField(max_length=100)
    given_names = models.CharField(max_length=100)
    nationality = models.CharField(max_length=100, default='Bangladeshi')
    date_of_birth = models.DateField(null=True, blank=True)
    place_of_birth = models.CharField(max_length=100, blank=True, null=True)
    issue_date = models.DateField()
    expiry_date = models.DateField()
    issuing_authority = models.CharField(max_length=100, default='DIP / Dhaka')
    scanned_copy = models.FileField(upload_to='passports/', blank=True, null=True)
    is_primary = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_expired(self):
        from django.utils import timezone
        return self.expiry_date < timezone.now().date()

    def __str__(self):
        return f"Passport {self.passport_number} - {self.customer.full_name}"


class CustomerCommunication(models.Model):
    class CommType(models.TextChoices):
        CALL = 'CALL', 'Phone Call'
        WHATSAPP = 'WHATSAPP', 'WhatsApp Message'
        EMAIL = 'EMAIL', 'Email'
        MEETING = 'MEETING', 'Office Visit / Meeting'

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='communications')
    agent = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='agent_communications')
    comm_type = models.CharField(max_length=20, choices=CommType.choices, default=CommType.CALL)
    summary = models.CharField(max_length=255)
    notes = models.TextField(blank=True, null=True)
    next_follow_up_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.comm_type}] {self.customer.full_name} - {self.summary}"


class CustomerDocument(models.Model):
    class DocType(models.TextChoices):
        PASSPORT = 'PASSPORT', 'Passport Copy'
        NID = 'NID', 'NID / ID Card'
        VISA = 'VISA', 'Visa Copy'
        PHOTO = 'PHOTO', 'Photo'
        BANK_STATEMENT = 'BANK_STATEMENT', 'Bank Statement'
        TICKET = 'TICKET', 'Air Ticket'
        HOTEL_VOUCHER = 'HOTEL_VOUCHER', 'Hotel Voucher'
        OTHER = 'OTHER', 'Other'

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='documents')
    title = models.CharField(max_length=200)
    doc_type = models.CharField(max_length=30, choices=DocType.choices, default=DocType.OTHER)
    document_file = models.FileField(upload_to='customer_docs/', blank=True, null=True)
    file_url = models.CharField(max_length=500, blank=True, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.doc_type}) - {self.customer.full_name}"
