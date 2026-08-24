from rest_framework import serializers
from .models import EmployeeProfile, Attendance, CommissionRecord, TaskAssignment

class EmployeeProfileSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_role = serializers.CharField(source='user.role', read_only=True)
    branch = serializers.CharField(source='user.branch', read_only=True)

    class Meta:
        model = EmployeeProfile
        fields = '__all__'


class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.get_full_name', read_only=True)

    class Meta:
        model = Attendance
        fields = '__all__'


class CommissionRecordSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.get_full_name', read_only=True)
    booking_reference = serializers.CharField(source='booking.booking_reference', read_only=True)

    class Meta:
        model = CommissionRecord
        fields = '__all__'


class TaskAssignmentSerializer(serializers.ModelSerializer):
    assigned_by_name = serializers.CharField(source='assigned_by.get_full_name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)

    class Meta:
        model = TaskAssignment
        fields = '__all__'
