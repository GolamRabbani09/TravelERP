import uuid
from django.db import models
from django.conf import settings
from apps.crm.models import Customer, PassportDetail

class VisaType(models.TextChoices):
    TOURIST = 'TOURIST', 'Tourist Visa'
    BUSINESS = 'BUSINESS', 'Business Visa'
    STUDENT = 'STUDENT', 'Student Visa'
    WORK_PERMIT = 'WORK_PERMIT', 'Work Permit / Employment'
    UMRAH_HAJJ = 'UMRAH_HAJJ', 'Umrah / Hajj Visa'
    TRANSIT = 'TRANSIT', 'Transit Visa'

class VisaStatus(models.TextChoices):
    DOCUMENTS_PENDING = 'DOCUMENTS_PENDING', 'Documents Pending'
    DOCUMENTS_VERIFIED = 'DOCUMENTS_VERIFIED', 'Documents Verified'
    APPOINTMENT_SCHEDULED = 'APPOINTMENT_SCHEDULED', 'Embassy Appointment Scheduled'
    SUBMITTED_TO_EMBASSY = 'SUBMITTED_TO_EMBASSY', 'Submitted to Embassy'
    UNDER_REVIEW = 'UNDER_REVIEW', 'Under Embassy Review'
    APPROVED = 'APPROVED', 'Visa Approved'
    REJECTED = 'REJECTED', 'Visa Rejected'
    DELIVERED = 'DELIVERED', 'Passport Delivered to Client'

class VisaApplication(models.Model):
    application_id = models.CharField(max_length=50, unique=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='visa_applications')
    passport = models.ForeignKey(PassportDetail, on_delete=models.SET_NULL, null=True, blank=True, related_name='visa_applications')
    destination_country = models.CharField(max_length=100)
    visa_type = models.CharField(max_length=30, choices=VisaType.choices, default=VisaType.TOURIST)
    assigned_officer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='handled_visas'
    )
    status = models.CharField(max_length=30, choices=VisaStatus.choices, default=VisaStatus.DOCUMENTS_PENDING)
    
    embassy_appointment_date = models.DateField(null=True, blank=True)
    submission_date = models.DateField(null=True, blank=True)
    decision_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    
    service_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    embassy_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    total_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    
    rejection_reason = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.application_id:
            random_suffix = uuid.uuid4().hex[:6].upper()
            self.application_id = f"VISA-{random_suffix}"
        self.total_fee = self.service_fee + self.embassy_fee
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.application_id} - {self.destination_country} ({self.customer.full_name})"


class VisaDocumentChecklist(models.Model):
    application = models.ForeignKey(VisaApplication, on_delete=models.CASCADE, related_name='checklist_items')
    document_name = models.CharField(max_length=200)
    is_mandatory = models.BooleanField(default=True)
    is_submitted = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    file_attachment = models.FileField(upload_to='visa_docs/', blank=True, null=True)
    file_url = models.CharField(max_length=500, blank=True, null=True)
    notes = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.document_name} - {'Submitted' if self.is_submitted else 'Pending'}"


class VisaStatusLog(models.Model):
    application = models.ForeignKey(VisaApplication, on_delete=models.CASCADE, related_name='status_logs')
    status = models.CharField(max_length=30, choices=VisaStatus.choices)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    comment = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.application.application_id} -> {self.status} at {self.timestamp}"
