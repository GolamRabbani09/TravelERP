from django.urls import path
from .views import (
    OwnerDashboardAnalyticsView,
    ManagerDashboardAnalyticsView,
    EmployeeDashboardAnalyticsView,
    AccountantDashboardAnalyticsView,
    CustomerPortalAnalyticsView
)

urlpatterns = [
    path('owner/', OwnerDashboardAnalyticsView.as_view(), name='analytics_owner'),
    path('manager/', ManagerDashboardAnalyticsView.as_view(), name='analytics_manager'),
    path('employee/', EmployeeDashboardAnalyticsView.as_view(), name='analytics_employee'),
    path('accountant/', AccountantDashboardAnalyticsView.as_view(), name='analytics_accountant'),
    path('customer/', CustomerPortalAnalyticsView.as_view(), name='analytics_customer'),
]
