from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AccountTransactionViewSet, ExpenseCategoryViewSet,
    ExpenseItemViewSet, ProfitLossReportView, FinancialSummaryView
)

router = DefaultRouter()
router.register(r'transactions', AccountTransactionViewSet, basename='transaction')
router.register(r'expense-categories', ExpenseCategoryViewSet, basename='expense-category')
router.register(r'expenses', ExpenseItemViewSet, basename='expense')

urlpatterns = [
    path('reports/profit-loss/', ProfitLossReportView.as_view(), name='profit_loss_report'),
    path('summary/', FinancialSummaryView.as_view(), name='financial_summary'),
    path('', include(router.urls)),
]
