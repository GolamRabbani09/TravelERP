from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, CustomPermission, AuditLog, UserRole

class CustomPermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomPermission
        fields = [
            'id', 'user', 'can_view_financials', 'can_manage_bookings',
            'can_delete_records', 'can_manage_staff', 'can_manage_packages',
            'can_manage_visa', 'can_export_reports', 'can_manage_settings', 'updated_at'
        ]
        read_only_fields = ['id', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    permissions = CustomPermissionSerializer(read_only=True)
    manager_name = serializers.CharField(source='manager.get_full_name', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'role', 'role_display',
            'phone', 'branch', 'avatar', 'address', 'manager', 'manager_name',
            'is_active_staff', 'is_active', 'permissions', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserCreateUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'password', 'first_name', 'last_name',
            'role', 'phone', 'branch', 'address', 'manager', 'is_active_staff'
        ]

    def create(self, validated_data):
        password = validated_data.pop('password', '12345678')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        # Initialize default permissions based on role
        is_owner_or_acct = user.role in [UserRole.OWNER, UserRole.ACCOUNTANT]
        CustomPermission.objects.create(
            user=user,
            can_view_financials=is_owner_or_acct,
            can_manage_bookings=user.role in [UserRole.OWNER, UserRole.MANAGER, UserRole.EMPLOYEE],
            can_manage_staff=user.role == UserRole.OWNER,
            can_manage_packages=user.role in [UserRole.OWNER, UserRole.MANAGER],
            can_manage_settings=user.role == UserRole.OWNER,
            can_export_reports=user.role in [UserRole.OWNER, UserRole.MANAGER, UserRole.ACCOUNTANT],
        )
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', default='System', read_only=True)
    user_role = serializers.CharField(source='user.get_role_display', default='System', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'user', 'user_name', 'user_role', 'action', 'module', 'target_id', 'description', 'ip_address', 'created_at']


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email'] = user.email
        token['role'] = user.role
        token['full_name'] = user.get_full_name() or user.username
        token['branch'] = user.branch
        return token

    def validate(self, attrs):
        username_or_email = attrs.get(self.username_field, '')
        if username_or_email:
            from django.db.models import Q
            user_obj = User.objects.filter(
                Q(username__iexact=username_or_email) | Q(email__iexact=username_or_email)
            ).first()
            if user_obj:
                attrs[self.username_field] = user_obj.username

        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        # Log successful login
        AuditLog.objects.create(
            user=self.user,
            action=AuditLog.ActionType.LOGIN,
            module='Authentication',
            target_id=str(self.user.id),
            description=f"User {self.user.username} ({self.user.role}) logged in successfully."
        )
        return data
