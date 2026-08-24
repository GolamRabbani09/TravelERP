from rest_framework import viewsets, permissions, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Q
from django.utils import timezone
import datetime

from .models import AccountTransaction, ExpenseCategory, ExpenseItem, PaymentCategory, TransactionType
from .serializers import AccountTransactionSerializer, ExpenseCategorySerializer, ExpenseItemSerializer
from apps.accounts.permissions import HasFinancialAccess, IsStaffUser
from apps.bookings.models import Booking

class AccountTransactionViewSet(viewsets.ModelViewSet):
    permission_classes = [HasFinancialAccess]
    serializer_class = AccountTransactionSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['voucher_number', 'account_head', 'party_name', 'reference_id']
    ordering_fields = ['transaction_date', 'amount', 'created_at']

    def get_queryset(self):
        queryset = AccountTransaction.objects.all().select_related('recorded_by')
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        trx_type = self.request.query_params.get('transaction_type')
        if trx_type:
            queryset = queryset.filter(transaction_type=trx_type)
        return queryset

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)


class ExpenseCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [HasFinancialAccess]
    serializer_class = ExpenseCategorySerializer
    queryset = ExpenseCategory.objects.all()


class ExpenseItemViewSet(viewsets.ModelViewSet):
    permission_classes = [HasFinancialAccess]
    serializer_class = ExpenseItemSerializer
    queryset = ExpenseItem.objects.all().select_related('category', 'recorded_by')
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'vendor_payee', 'category__name']
    ordering_fields = ['expense_date', 'amount']

    def perform_create(self, serializer):
        expense = serializer.save(recorded_by=self.request.user)
        # Also create a corresponding AccountTransaction record
        AccountTransaction.objects.create(
            transaction_type=TransactionType.OFFICE_EXPENSE,
            category=PaymentCategory.EXPENSE,
            amount=expense.amount,
            payment_method=expense.payment_method,
            account_head=f"Expense: {expense.category.name if expense.category else 'General'}",
            party_name=expense.vendor_payee or 'Vendor',
            reference_id=f"EXP-{expense.id}",
            recorded_by=self.request.user,
            transaction_date=expense.expense_date,
            notes=expense.notes
        )


class ProfitLossReportView(APIView):
    permission_classes = [HasFinancialAccess]

    def get(self, request):
        now = timezone.now()
        year = int(request.query_params.get('year', now.year))

        # Monthly breakdown for the year
        monthly_data = []
        for month in range(1, 13):
            income = AccountTransaction.objects.filter(
                category=PaymentCategory.INCOME,
                transaction_date__year=year,
                transaction_date__month=month
            ).aggregate(total=Sum('amount'))['total'] or 0

            expense = AccountTransaction.objects.filter(
                category=PaymentCategory.EXPENSE,
                transaction_date__year=year,
                transaction_date__month=month
            ).aggregate(total=Sum('amount'))['total'] or 0

            net_profit = float(income) - float(expense)
            month_name = datetime.date(year, month, 1).strftime('%b')
            monthly_data.append({
                'month': month_name,
                'income': float(income),
                'expense': float(expense),
                'profit': net_profit
            })

        total_income = AccountTransaction.objects.filter(
            category=PaymentCategory.INCOME,
            transaction_date__year=year
        ).aggregate(total=Sum('amount'))['total'] or 0

        total_expense = AccountTransaction.objects.filter(
            category=PaymentCategory.EXPENSE,
            transaction_date__year=year
        ).aggregate(total=Sum('amount'))['total'] or 0

        net_profit_annual = float(total_income) - float(total_expense)

        # Category-wise expense breakdown
        expenses_by_head = AccountTransaction.objects.filter(
            category=PaymentCategory.EXPENSE,
            transaction_date__year=year
        ).values('account_head').annotate(total=Sum('amount')).order_by('-total')[:6]

        return Response({
            'year': year,
            'total_income': float(total_income),
            'total_expense': float(total_expense),
            'net_profit': net_profit_annual,
            'profit_margin': round((net_profit_annual / float(total_income) * 100) if total_income > 0 else 0, 1),
            'monthly_trends': monthly_data,
            'expense_breakdown': list(expenses_by_head)
        })


class FinancialSummaryView(APIView):
    permission_classes = [HasFinancialAccess]

    def get(self, request):
        total_income = AccountTransaction.objects.filter(category=PaymentCategory.INCOME).aggregate(total=Sum('amount'))['total'] or 0
        total_expense = AccountTransaction.objects.filter(category=PaymentCategory.EXPENSE).aggregate(total=Sum('amount'))['total'] or 0
        
        # Outstanding customer dues
        total_customer_dues = Booking.objects.aggregate(total=Sum('due_amount'))['total'] or 0
        
        # Payment method distribution
        methods = AccountTransaction.objects.values('payment_method').annotate(total=Sum('amount'))

        return Response({
            'total_collected': float(total_income),
            'total_disbursed': float(total_expense),
            'net_cash_balance': float(total_income) - float(total_expense),
            'total_receivable_dues': float(total_customer_dues),
            'payment_methods': list(methods)
        })
