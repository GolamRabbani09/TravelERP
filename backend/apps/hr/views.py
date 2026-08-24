from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import EmployeeProfile, Attendance, CommissionRecord, TaskAssignment
from .serializers import (
    EmployeeProfileSerializer, AttendanceSerializer,
    CommissionRecordSerializer, TaskAssignmentSerializer
)
from apps.accounts.permissions import IsStaffUser, IsOwnerUser, IsManagerUser

class EmployeeProfileViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = EmployeeProfileSerializer
    queryset = EmployeeProfile.objects.all().select_related('user')
    filter_backends = [filters.SearchFilter]
    search_fields = ['employee_id', 'designation', 'user__first_name', 'user__last_name', 'department']


class AttendanceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = AttendanceSerializer
    queryset = Attendance.objects.all().select_related('employee')

    def get_queryset(self):
        user = self.request.user
        if user.is_owner() or user.is_manager():
            return Attendance.objects.all().select_related('employee')
        return Attendance.objects.filter(employee=user)

    @action(detail=False, methods=['post'])
    def clock_in(self, request):
        today = timezone.now().date()
        current_time = timezone.now().time()
        attendance, created = Attendance.objects.get_or_create(
            employee=request.user,
            date=today,
            defaults={'clock_in': current_time, 'status': Attendance.Status.PRESENT}
        )
        if not created and not attendance.clock_in:
            attendance.clock_in = current_time
            attendance.save()
        return Response(AttendanceSerializer(attendance).data)

    @action(detail=False, methods=['post'])
    def clock_out(self, request):
        today = timezone.now().date()
        current_time = timezone.now().time()
        try:
            attendance = Attendance.objects.get(employee=request.user, date=today)
            attendance.clock_out = current_time
            attendance.save()
            return Response(AttendanceSerializer(attendance).data)
        except Attendance.DoesNotExist:
            return Response({'error': 'No clock-in record found for today'}, status=status.HTTP_400_BAD_REQUEST)


class CommissionRecordViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = CommissionRecordSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_owner() or user.is_accountant() or user.is_manager():
            return CommissionRecord.objects.all().select_related('employee', 'booking')
        return CommissionRecord.objects.filter(employee=user).select_related('employee', 'booking')

    @action(detail=True, methods=['post'], permission_classes=[IsOwnerUser])
    def mark_paid(self, request, pk=None):
        record = self.get_object()
        record.is_paid = True
        record.paid_date = timezone.now().date()
        record.save()
        return Response(CommissionRecordSerializer(record).data)


class TaskAssignmentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffUser]
    serializer_class = TaskAssignmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_owner() or user.is_manager():
            return TaskAssignment.objects.all().select_related('assigned_by', 'assigned_to')
        return TaskAssignment.objects.filter(assigned_to=user).select_related('assigned_by', 'assigned_to')

    def perform_create(self, serializer):
        serializer.save(assigned_by=self.request.user)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        task = self.get_object()
        new_status = request.data.get('status')
        if new_status in TaskAssignment.Status.values:
            task.status = new_status
            if new_status == TaskAssignment.Status.COMPLETED:
                task.completed_at = timezone.now()
            task.save()
            return Response(TaskAssignmentSerializer(task).data)
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
