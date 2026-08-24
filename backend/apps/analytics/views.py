from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Sum, Count, Q
from django.utils import timezone
import datetime

from apps.accounts.models import User, UserRole, AuditLog
from apps.accounts.permissions import IsOwnerUser, IsManagerUser, IsStaffUser, HasFinancialAccess, IsCustomerUser
from apps.crm.models import Customer
from apps.packages.models import TourPackage
from apps.bookings.models import Booking, BookingStatus, PaymentStatus, BookingInvoice
from apps.visa_management.models import VisaApplication, VisaStatus
from apps.accounting.models import AccountTransaction, PaymentCategory, ExpenseItem
from apps.hr.models import EmployeeProfile, TaskAssignment, CommissionRecord, Attendance
from apps.suppliers.models import Supplier

class OwnerDashboardAnalyticsView(APIView):
    permission_classes = [IsOwnerUser]

    def get(self, request):
        now = timezone.now()
        year = now.year

        # High-level Financial KPIs
        total_revenue = Booking.objects.aggregate(total=Sum('net_amount'))['total'] or 0
        total_collected = Booking.objects.aggregate(total=Sum('paid_amount'))['total'] or 0
        total_dues = Booking.objects.aggregate(total=Sum('due_amount'))['total'] or 0
        total_expenses = AccountTransaction.objects.filter(category=PaymentCategory.EXPENSE).aggregate(total=Sum('amount'))['total'] or 0
        net_profit = float(total_collected) - float(total_expenses)

        total_bookings = Booking.objects.count()
        total_customers = Customer.objects.count()
        total_staff = User.objects.exclude(role=UserRole.CUSTOMER).count()

        # Monthly Sales & Collections (12 months)
        monthly_trends = []
        for month in range(1, 13):
            sales = Booking.objects.filter(
                created_at__year=year,
                created_at__month=month
            ).aggregate(total=Sum('net_amount'))['total'] or 0

            collected = Booking.objects.filter(
                created_at__year=year,
                created_at__month=month
            ).aggregate(total=Sum('paid_amount'))['total'] or 0

            month_name = datetime.date(year, month, 1).strftime('%b')
            monthly_trends.append({
                'month': month_name,
                'sales': float(sales),
                'collected': float(collected)
            })

        # Booking type distribution
        booking_types = Booking.objects.values('booking_type').annotate(count=Count('id'), total_val=Sum('net_amount'))

        # Visa statistics
        total_visas = VisaApplication.objects.count()
        approved_visas = VisaApplication.objects.filter(status=VisaStatus.APPROVED).count()
        in_progress_visas = VisaApplication.objects.filter(
            status__in=[VisaStatus.DOCUMENTS_PENDING, VisaStatus.DOCUMENTS_VERIFIED, VisaStatus.APPOINTMENT_SCHEDULED, VisaStatus.SUBMITTED_TO_EMBASSY, VisaStatus.UNDER_REVIEW]
        ).count()
        rejected_visas = VisaApplication.objects.filter(status=VisaStatus.REJECTED).count()
        visa_success_rate = round((approved_visas / total_visas * 100) if total_visas > 0 else 0, 1)

        # Top Staff Performance Leaderboard
        staff_leaderboard = User.objects.filter(role=UserRole.EMPLOYEE).annotate(
            sales_count=Count('handled_bookings'),
            total_sales=Sum('handled_bookings__net_amount')
        ).order_by('-total_sales')[:5].values('id', 'first_name', 'last_name', 'username', 'sales_count', 'total_sales')

        # Best Selling Tour Packages
        top_packages = TourPackage.objects.annotate(
            booking_count=Count('bookings'),
            revenue=Sum('bookings__net_amount')
        ).order_by('-booking_count')[:5].values('id', 'title', 'destination', 'base_price', 'booking_count', 'revenue')

        # Recent Audit Logs
        recent_logs = AuditLog.objects.select_related('user').order_by('-created_at')[:8].values(
            'id', 'user__first_name', 'user__last_name', 'user__username', 'action', 'module', 'target_id', 'description', 'created_at'
        )

        return Response({
            'kpis': {
                'total_revenue': float(total_revenue),
                'total_collected': float(total_collected),
                'total_dues': float(total_dues),
                'total_expenses': float(total_expenses),
                'net_profit': net_profit,
                'profit_margin': round((net_profit / float(total_revenue) * 100) if total_revenue > 0 else 0, 1),
                'total_bookings': total_bookings,
                'total_customers': total_customers,
                'total_staff': total_staff,
                'visa_success_rate': visa_success_rate,
            },
            'monthly_trends': monthly_trends,
            'booking_types': list(booking_types),
            'visa_stats': {
                'total': total_visas,
                'approved': approved_visas,
                'in_progress': in_progress_visas,
                'rejected': rejected_visas,
                'success_rate': visa_success_rate
            },
            'staff_leaderboard': list(staff_leaderboard),
            'top_packages': list(top_packages),
            'recent_logs': list(recent_logs)
        })


class ManagerDashboardAnalyticsView(APIView):
    permission_classes = [IsManagerUser]

    def get(self, request):
        user = request.user
        
        # Operational KPIs
        total_bookings = Booking.objects.count()
        pending_bookings = Booking.objects.filter(booking_status=BookingStatus.PENDING).count()
        active_tours = Booking.objects.filter(booking_status=BookingStatus.IN_PROGRESS).count()
        active_visas = VisaApplication.objects.filter(
            status__in=[VisaStatus.DOCUMENTS_PENDING, VisaStatus.DOCUMENTS_VERIFIED, VisaStatus.SUBMITTED_TO_EMBASSY, VisaStatus.UNDER_REVIEW]
        ).count()

        # Task overview
        pending_tasks = TaskAssignment.objects.filter(status__in=[TaskAssignment.Status.TODO, TaskAssignment.Status.IN_PROGRESS]).count()
        urgent_tasks = TaskAssignment.objects.filter(priority=TaskAssignment.Priority.URGENT, status__in=[TaskAssignment.Status.TODO, TaskAssignment.Status.IN_PROGRESS]).count()

        # Team list with assigned workloads
        team_members = User.objects.filter(role=UserRole.EMPLOYEE).annotate(
            active_bookings=Count('handled_bookings', filter=Q(handled_bookings__booking_status__in=[BookingStatus.PENDING, BookingStatus.IN_PROGRESS])),
            assigned_customers_count=Count('assigned_customers'),
            pending_tasks_count=Count('assigned_tasks', filter=Q(assigned_tasks__status__in=[TaskAssignment.Status.TODO, TaskAssignment.Status.IN_PROGRESS]))
        ).values('id', 'first_name', 'last_name', 'username', 'branch', 'active_bookings', 'assigned_customers_count', 'pending_tasks_count')

        # Recent Bookings requiring attention
        recent_pending_bookings = Booking.objects.filter(booking_status=BookingStatus.PENDING).select_related('customer', 'assigned_agent')[:6].values(
            'id', 'booking_reference', 'customer__first_name', 'customer__last_name', 'booking_type', 'net_amount', 'created_at'
        )

        return Response({
            'kpis': {
                'total_bookings': total_bookings,
                'pending_bookings': pending_bookings,
                'active_tours': active_tours,
                'active_visas': active_visas,
                'pending_tasks': pending_tasks,
                'urgent_tasks': urgent_tasks,
            },
            'team_workload': list(team_members),
            'recent_pending_bookings': list(recent_pending_bookings)
        })


class EmployeeDashboardAnalyticsView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        user = request.user
        
        my_customers_count = Customer.objects.filter(assigned_agent=user).count() if user.is_employee() else Customer.objects.count()
        my_bookings = Booking.objects.filter(assigned_agent=user) if user.is_employee() else Booking.objects.all()
        
        my_total_sales = my_bookings.aggregate(total=Sum('net_amount'))['total'] or 0
        my_active_bookings = my_bookings.filter(booking_status__in=[BookingStatus.PENDING, BookingStatus.IN_PROGRESS]).count()
        
        # My Visas
        my_visas = VisaApplication.objects.filter(assigned_officer=user) if (user.is_employee() or user.is_visa_officer()) else VisaApplication.objects.all()
        my_active_visas = my_visas.filter(status__in=[VisaStatus.DOCUMENTS_PENDING, VisaStatus.DOCUMENTS_VERIFIED, VisaStatus.SUBMITTED_TO_EMBASSY, VisaStatus.UNDER_REVIEW]).count()
        
        # My Commissions
        my_commissions_earned = CommissionRecord.objects.filter(employee=user).aggregate(total=Sum('amount'))['total'] or 0
        my_pending_commissions = CommissionRecord.objects.filter(employee=user, is_paid=False).aggregate(total=Sum('amount'))['total'] or 0

        # My Assigned Tasks
        my_tasks = TaskAssignment.objects.filter(assigned_to=user).order_by('due_date')[:6].values(
            'id', 'title', 'priority', 'status', 'due_date'
        )

        # Recent Bookings handled
        my_recent_bookings = my_bookings.order_by('-created_at')[:5].values(
            'id', 'booking_reference', 'customer__first_name', 'customer__last_name', 'booking_type', 'net_amount', 'booking_status', 'created_at'
        )

        # Sales Target simulation
        monthly_target = 50000.00
        current_month_sales = my_bookings.filter(
            created_at__year=timezone.now().year,
            created_at__month=timezone.now().month
        ).aggregate(total=Sum('net_amount'))['total'] or 0
        target_progress = min(100, round((float(current_month_sales) / monthly_target) * 100, 1))

        return Response({
            'kpis': {
                'my_customers_count': my_customers_count,
                'my_total_sales': float(my_total_sales),
                'my_active_bookings': my_active_bookings,
                'my_active_visas': my_active_visas,
                'my_commissions_earned': float(my_commissions_earned),
                'my_pending_commissions': float(my_pending_commissions),
                'current_month_sales': float(current_month_sales),
                'monthly_target': monthly_target,
                'target_progress_percentage': target_progress
            },
            'my_tasks': list(my_tasks),
            'my_recent_bookings': list(my_recent_bookings)
        })


class AccountantDashboardAnalyticsView(APIView):
    permission_classes = [HasFinancialAccess]

    def get(self, request):
        now = timezone.now()
        
        total_income = AccountTransaction.objects.filter(category=PaymentCategory.INCOME).aggregate(total=Sum('amount'))['total'] or 0
        total_expense = AccountTransaction.objects.filter(category=PaymentCategory.EXPENSE).aggregate(total=Sum('amount'))['total'] or 0
        customer_dues = Booking.objects.aggregate(total=Sum('due_amount'))['total'] or 0
        supplier_payables = Supplier.objects.aggregate(total=Sum('payable_balance'))['total'] or 0

        # Unpaid / Partially paid invoices
        unpaid_invoices_count = BookingInvoice.objects.filter(due_amount__gt=0).count()
        unpaid_invoices_amount = BookingInvoice.objects.aggregate(total=Sum('due_amount'))['total'] or 0

        # Recent transactions
        recent_trx = AccountTransaction.objects.order_by('-created_at')[:8].values(
            'id', 'voucher_number', 'category', 'transaction_type', 'amount', 'account_head', 'party_name', 'payment_method', 'transaction_date'
        )

        return Response({
            'kpis': {
                'total_income': float(total_income),
                'total_expense': float(total_expense),
                'net_cash_flow': float(total_income) - float(total_expense),
                'customer_dues': float(customer_dues),
                'supplier_payables': float(supplier_payables),
                'unpaid_invoices_count': unpaid_invoices_count,
                'unpaid_invoices_amount': float(unpaid_invoices_amount)
            },
            'recent_transactions': list(recent_trx)
        })


class CustomerPortalAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        customer = getattr(user, 'customer_profile', None)

        if not customer:
            # Check if customer exists by email/phone
            customer = Customer.objects.filter(email=user.email).first()

        if not customer:
            return Response({
                'has_profile': False,
                'kpis': {'active_trips': 0, 'visas_in_progress': 0, 'total_spent': 0, 'due_amount': 0},
                'my_bookings': [],
                'my_visas': [],
                'my_passports': []
            })

        my_bookings = Booking.objects.filter(customer=customer).select_related('tour_package').order_by('-created_at')
        my_visas = VisaApplication.objects.filter(customer=customer).order_by('-created_at')
        my_passports = customer.passports.all()

        active_trips = my_bookings.filter(booking_status__in=[BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS]).count()
        visas_in_progress = my_visas.filter(status__in=[VisaStatus.DOCUMENTS_PENDING, VisaStatus.DOCUMENTS_VERIFIED, VisaStatus.SUBMITTED_TO_EMBASSY, VisaStatus.UNDER_REVIEW]).count()
        total_spent = my_bookings.aggregate(total=Sum('paid_amount'))['total'] or 0
        total_due = my_bookings.aggregate(total=Sum('due_amount'))['total'] or 0

        bookings_data = my_bookings[:5].values(
            'id', 'booking_reference', 'booking_type', 'destination', 'travel_date', 'return_date', 'net_amount', 'paid_amount', 'due_amount', 'booking_status', 'payment_status'
        )

        visas_data = my_visas[:5].values(
            'id', 'application_id', 'destination_country', 'visa_type', 'status', 'embassy_appointment_date', 'submission_date', 'created_at'
        )

        return Response({
            'has_profile': True,
            'customer_name': customer.full_name,
            'kpis': {
                'active_trips': active_trips,
                'visas_in_progress': visas_in_progress,
                'total_spent': float(total_spent),
                'total_due': float(total_due)
            },
            'my_bookings': list(bookings_data),
            'my_visas': list(visas_data),
            'my_passports': list(my_passports.values('id', 'passport_number', 'expiry_date', 'nationality'))
        })
