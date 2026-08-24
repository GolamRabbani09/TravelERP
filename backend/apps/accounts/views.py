from rest_framework import generics, viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q

from .models import User, CustomPermission, AuditLog, UserRole
from .serializers import (
    UserSerializer, UserCreateUpdateSerializer,
    CustomPermissionSerializer, AuditLogSerializer,
    CustomTokenObtainPairSerializer
)
from .permissions import IsOwnerUser, IsManagerUser, IsStaffUser

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserCreateUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = User.objects.all().select_related('permissions', 'manager').order_by('-created_at')

        role_filter = self.request.query_params.get('role')
        if role_filter:
            queryset = queryset.filter(role=role_filter)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search)
            )

        # Access restriction:
        # Owner & Superadmin: see all users
        # Manager: see all staff and customers in their branch or team, but cannot edit owners
        # Employee / Accountant: see customer list or staff contact directory
        if user.is_owner() or user.is_superuser:
            return queryset
        elif user.is_manager():
            return queryset.exclude(role=UserRole.OWNER)
        elif user.is_accountant() or user.is_employee() or user.is_visa_officer():
            # Staff can see customers & public staff directory
            return queryset.exclude(role=UserRole.OWNER)
        else:
            # Customer only sees their own profile
            return queryset.filter(id=user.id)

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return UserCreateUpdateSerializer
        return UserSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='User Management',
            target_id=str(user.id),
            description=f"Created user {user.username} with role {user.role}"
        )

    def perform_update(self, serializer):
        user = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.UPDATE,
            module='User Management',
            target_id=str(user.id),
            description=f"Updated user {user.username} ({user.role})"
        )

    def perform_destroy(self, instance):
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.DELETE,
            module='User Management',
            target_id=str(instance.id),
            description=f"Deleted user {instance.username} ({instance.role})"
        )
        instance.delete()


class CustomPermissionUpdateView(generics.RetrieveUpdateAPIView):
    queryset = CustomPermission.objects.all()
    serializer_class = CustomPermissionSerializer
    permission_classes = [IsOwnerUser]
    lookup_field = 'user_id'

    def perform_update(self, serializer):
        permission = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.UPDATE,
            module='Permission Management',
            target_id=str(permission.user.id),
            description=f"Updated granular permissions for {permission.user.username}"
        )


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().select_related('user')
    serializer_class = AuditLogSerializer
    permission_classes = [IsOwnerUser]

    def get_queryset(self):
        queryset = super().get_queryset()
        module = self.request.query_params.get('module')
        action = self.request.query_params.get('action')
        user_id = self.request.query_params.get('user_id')
        if module:
            queryset = queryset.filter(module__iexact=module)
        if action:
            queryset = queryset.filter(action=action)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        return queryset


class StaffHierarchyView(APIView):
    permission_classes = [IsManagerUser]

    def get(self, request):
        owners = User.objects.filter(role=UserRole.OWNER)
        managers = User.objects.filter(role=UserRole.MANAGER).prefetch_related('subordinates')
        
        hierarchy = []
        for mgr in managers:
            subordinates = mgr.subordinates.filter(is_active=True).values('id', 'username', 'first_name', 'last_name', 'role', 'phone')
            hierarchy.append({
                'id': mgr.id,
                'name': mgr.get_full_name() or mgr.username,
                'email': mgr.email,
                'branch': mgr.branch,
                'role': mgr.role,
                'subordinates_count': len(subordinates),
                'subordinates': list(subordinates)
            })

        return Response({
            'owners_count': owners.count(),
            'managers': hierarchy,
            'unassigned_employees': list(User.objects.filter(role=UserRole.EMPLOYEE, manager__isnull=True).values('id', 'username', 'first_name', 'last_name', 'email'))
        })
