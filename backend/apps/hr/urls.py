from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    EmployeeProfileViewSet, AttendanceViewSet,
    CommissionRecordViewSet, TaskAssignmentViewSet
)

router = DefaultRouter()
router.register(r'employees', EmployeeProfileViewSet, basename='employee-profile')
router.register(r'attendance', AttendanceViewSet, basename='attendance')
router.register(r'commissions', CommissionRecordViewSet, basename='commission')
router.register(r'tasks', TaskAssignmentViewSet, basename='task')

urlpatterns = [
    path('', include(router.urls)),
]
