from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView, CurrentUserView, UserViewSet,
    CustomPermissionUpdateView, AuditLogViewSet, StaffHierarchyView
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = [
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', CurrentUserView.as_view(), name='current_user'),
    path('permissions/<int:user_id>/', CustomPermissionUpdateView.as_view(), name='user_permissions'),
    path('hierarchy/', StaffHierarchyView.as_view(), name='staff_hierarchy'),
    path('', include(router.urls)),
]
