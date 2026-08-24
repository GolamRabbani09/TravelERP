from rest_framework.permissions import BasePermission
from .models import UserRole

class IsOwnerUser(BasePermission):
    """Allows access only to Owners / Super Admins."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_owner() or request.user.is_superuser))

class IsManagerUser(BasePermission):
    """Allows access to Managers and Owners."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_manager() or request.user.is_owner() or request.user.is_superuser))

class IsStaffUser(BasePermission):
    """Allows access to any internal agency staff (Owner, Manager, Employee, Accountant, Visa Officer)."""
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in [UserRole.OWNER, UserRole.MANAGER, UserRole.EMPLOYEE, UserRole.ACCOUNTANT, UserRole.VISA_OFFICER] or 
            request.user.is_superuser
        )

class IsAccountantUser(BasePermission):
    """Allows access to Accountants and Owners."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_accountant() or request.user.is_owner() or request.user.is_superuser))

class IsCustomerUser(BasePermission):
    """Allows access to Customer portal users."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_customer())

class HasFinancialAccess(BasePermission):
    """Checks if user is Owner, Accountant, or has granular financial permission."""
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_owner() or request.user.is_accountant() or request.user.is_superuser:
            return True
        if hasattr(request.user, 'permissions') and request.user.permissions.can_view_financials:
            return True
        return False
