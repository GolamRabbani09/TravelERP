from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Booking, PassengerDetail, BookingInvoice, BookingPayment, BookingStatus
from .serializers import (
    BookingSerializer, PassengerDetailSerializer,
    BookingInvoiceSerializer, BookingPaymentSerializer
)
from apps.accounts.models import AuditLog, UserRole
from apps.accounts.permissions import IsStaffUser

class BookingViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['booking_reference', 'customer__first_name', 'customer__last_name', 'customer__phone', 'destination', 'flight_pnr']
    ordering_fields = ['created_at', 'travel_date', 'total_amount', 'net_amount']

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return Booking.objects.filter(customer__user=user).select_related('customer', 'tour_package', 'assigned_agent')
        
        queryset = Booking.objects.all().select_related('customer', 'tour_package', 'assigned_agent').prefetch_related('passengers', 'payments')
        
        # Query params
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(booking_status=status_param)
            
        booking_type = self.request.query_params.get('booking_type')
        if booking_type:
            queryset = queryset.filter(booking_type=booking_type)

        payment_status = self.request.query_params.get('payment_status')
        if payment_status:
            queryset = queryset.filter(payment_status=payment_status)

        customer_id = self.request.query_params.get('customer_id')
        if customer_id:
            queryset = queryset.filter(customer_id=customer_id)

        assigned_to_me = self.request.query_params.get('assigned_to_me')
        if assigned_to_me == 'true' and user.is_employee():
            queryset = queryset.filter(assigned_agent=user)

        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        assigned_agent = user if user.is_employee() else None
        booking = serializer.save(assigned_agent=assigned_agent or serializer.validated_data.get('assigned_agent'))
        
        # Auto-create Invoice
        BookingInvoice.objects.create(
            booking=booking,
            subtotal=booking.total_amount,
            discount_amount=booking.discount_amount,
            grand_total=booking.net_amount,
            paid_amount=booking.paid_amount,
            due_amount=booking.due_amount
        )

        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.CREATE,
            module='Bookings',
            target_id=booking.booking_reference,
            description=f"Created {booking.get_booking_type_display()} ({booking.booking_reference}) for {booking.customer.full_name} - Amount: ${booking.net_amount}"
        )

    def perform_update(self, serializer):
        booking = serializer.save()
        
        # Update associated invoice if exists
        if hasattr(booking, 'invoice'):
            inv = booking.invoice
            inv.subtotal = booking.total_amount
            inv.discount_amount = booking.discount_amount
            inv.grand_total = booking.net_amount
            inv.paid_amount = booking.paid_amount
            inv.due_amount = booking.due_amount
            inv.save()

        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.ActionType.UPDATE,
            module='Bookings',
            target_id=booking.booking_reference,
            description=f"Updated booking {booking.booking_reference} (Status: {booking.booking_status}, Payment: {booking.payment_status})"
        )

    @action(detail=True, methods=['post'], permission_classes=[IsStaffUser])
    def add_payment(self, request, pk=None):
        booking = self.get_object()
        amount = request.data.get('amount')
        payment_method = request.data.get('payment_method', 'CASH')
        notes = request.data.get('notes', '')

        if not amount or float(amount) <= 0:
            return Response({'error': 'Valid payment amount is required'}, status=status.HTTP_400_BAD_REQUEST)

        payment = BookingPayment.objects.create(
            booking=booking,
            amount=amount,
            payment_method=payment_method,
            received_by=request.user,
            notes=notes
        )

        AuditLog.objects.create(
            user=request.user,
            action=AuditLog.ActionType.CREATE,
            module='Payments',
            target_id=payment.receipt_number,
            description=f"Collected payment of ${amount} for booking {booking.booking_reference}"
        )

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsStaffUser])
    def update_status(self, request, pk=None):
        booking = self.get_object()
        new_status = request.data.get('status')
        if new_status in BookingStatus.values:
            booking.booking_status = new_status
            booking.save()
            
            AuditLog.objects.create(
                user=request.user,
                action=AuditLog.ActionType.STATUS_CHANGE,
                module='Bookings',
                target_id=booking.booking_reference,
                description=f"Changed booking status of {booking.booking_reference} to {new_status}"
            )
            return Response(BookingSerializer(booking).data)
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)


class PassengerDetailViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PassengerDetailSerializer
    queryset = PassengerDetail.objects.all()


class BookingInvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingInvoiceSerializer
    queryset = BookingInvoice.objects.all()

    def get_queryset(self):
        user = self.request.user
        if user.is_customer():
            return BookingInvoice.objects.filter(booking__customer__user=user)
        return BookingInvoice.objects.all()


class BookingPaymentViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingPaymentSerializer
    queryset = BookingPayment.objects.all()
