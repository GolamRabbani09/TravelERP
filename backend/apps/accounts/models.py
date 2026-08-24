from django.contrib.auth.models import AbstractUser
from django.db import models

class UserRole(models.TextChoices):
    OWNER = 'OWNER', 'Owner / Super Admin'
    MANAGER = 'MANAGER', 'Operations Manager'
    EMPLOYEE = 'EMPLOYEE', 'Employee / Travel Agent'
    ACCOUNTANT = 'ACCOUNTANT', 'Accountant / Finance'
    VISA_OFFICER = 'VISA_OFFICER', 'Visa Officer'
    CUSTOMER = 'CUSTOMER', 'Customer / Client'

class User(AbstractUser):
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.EMPLOYEE
    )
    phone = models.CharField(max_length=30, blank=True, null=True)
    branch = models.CharField(max_length=100, default='Main Office')
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    manager = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='subordinates'
    )
    is_active_staff = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_owner(self):
        return self.role == UserRole.OWNER or self.is_superuser

    def is_manager(self):
        return self.role == UserRole.MANAGER

    def is_employee(self):
        return self.role == UserRole.EMPLOYEE

    def is_accountant(self):
        return self.role == UserRole.ACCOUNTANT

    def is_visa_officer(self):
        return self.role == UserRole.VISA_OFFICER

    def is_customer(self):
        return self.role == UserRole.CUSTOMER

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.get_role_display()})"


class CustomPermission(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='permissions')
    can_view_financials = models.BooleanField(default=False)
    can_manage_bookings = models.BooleanField(default=True)
    can_delete_records = models.BooleanField(default=False)
    can_manage_staff = models.BooleanField(default=False)
    can_manage_packages = models.BooleanField(default=False)
    can_manage_visa = models.BooleanField(default=True)
    can_export_reports = models.BooleanField(default=False)
    can_manage_settings = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Permissions for {self.user.username}"


class AuditLog(models.Model):
    class ActionType(models.TextChoices):
        CREATE = 'CREATE', 'Create'
        UPDATE = 'UPDATE', 'Update'
        DELETE = 'DELETE', 'Delete'
        LOGIN = 'LOGIN', 'Login'
        STATUS_CHANGE = 'STATUS_CHANGE', 'Status Change'

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_logs')
    action = models.CharField(max_length=20, choices=ActionType.choices)
    module = models.CharField(max_length=50)
    target_id = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        user_str = self.user.username if self.user else 'System'
        return f"[{self.created_at.strftime('%Y-%m-%d %H:%M')}] {user_str} - {self.action} on {self.module}"
