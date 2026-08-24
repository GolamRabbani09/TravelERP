import uuid
from django.db import models
from django.conf import settings
from apps.crm.models import Customer
from apps.packages.models import TourPackage

class BookingType(models.TextChoices):
    FLIGHT = 'FLIGHT', 'Flight Booking'
    HOTEL = 'HOTEL', 'Hotel Booking'
    TOUR_PACKAGE = 'TOUR_PACKAGE', 'Tour Package'
    VISA_SERVICE = 'VISA_SERVICE', 'Visa Service'
    CUSTOM_COMBO = 'CUSTOM_COMBO', 'Custom Combo Package'

class BookingStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending Approval'
    CONFIRMED = 'CONFIRMED', 'Confirmed'
    IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
    COMPLETED = 'COMPLETED', 'Completed'
    CANCELLED = 'CANCELLED', 'Cancelled'
    REFUNDED = 'REFUNDED', 'Refunded'

class PaymentStatus(models.TextChoices):
    UNPAID = 'UNPAID', 'Unpaid'
    PARTIALLY_PAID = 'PARTIALLY_PAID', 'Partially Paid'
    PAID = 'PAID', 'Fully Paid'
    REFUNDED = 'REFUNDED', 'Refunded'

class Booking(models.Model):
    booking_reference = models.CharField(max_length=50, unique=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='bookings')
    booking_type = models.CharField(max_length=30, choices=BookingType.choices, default=BookingType.TOUR_PACKAGE)
    tour_package = models.ForeignKey(TourPackage, on_delete=models.SET_NULL, null=True, blank=True, related_name='bookings')
    assigned_agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='handled_bookings'
    )
    travel_date = models.DateField(null=True, blank=True)
    return_date = models.DateField(null=True, blank=True)
    number_of_passengers = models.PositiveIntegerField(default=1)
    
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    net_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    due_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    
    payment_status = models.CharField(max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID)
    booking_status = models.CharField(max_length=20, choices=BookingStatus.choices, default=BookingStatus.PENDING)
    
    destination = models.CharField(max_length=150, blank=True, null=True)
    hotel_name = models.CharField(max_length=150, blank=True, null=True)
    flight_pnr = models.CharField(max_length=50, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.booking_reference:
            random_suffix = uuid.uuid4().hex[:6].upper()
            self.booking_reference = f"BK-{random_suffix}"
        
        self.net_amount = max(0, self.total_amount - self.discount_amount)
        self.due_amount = max(0, self.net_amount - self.paid_amount)
        
        if self.paid_amount >= self.net_amount and self.net_amount > 0:
            self.payment_status = PaymentStatus.PAID
        elif self.paid_amount > 0:
            self.payment_status = PaymentStatus.PARTIALLY_PAID
        else:
            self.payment_status = PaymentStatus.UNPAID

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.booking_reference} - {self.customer.full_name} ({self.get_booking_type_display()})"


class PassengerDetail(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='passengers')
    full_name = models.CharField(max_length=150)
    gender = models.CharField(max_length=10, choices=[('MALE', 'Male'), ('FEMALE', 'Female'), ('OTHER', 'Other')], default='MALE')
    passenger_type = models.CharField(max_length=20, choices=[('ADULT', 'Adult'), ('CHILD', 'Child'), ('INFANT', 'Infant')], default='ADULT')
    passport_number = models.CharField(max_length=50, blank=True, null=True)
    ticket_number = models.CharField(max_length=50, blank=True, null=True)
    seat_number = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return f"{self.full_name} ({self.passenger_type}) - {self.booking.booking_reference}"


class BookingInvoice(models.Model):
    invoice_number = models.CharField(max_length=50, unique=True, blank=True)
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='invoice')
    invoice_date = models.DateField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2)
    paid_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    due_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    is_issued = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            random_suffix = uuid.uuid4().hex[:6].upper()
            self.invoice_number = f"INV-{random_suffix}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Invoice {self.invoice_number} ({self.booking.booking_reference})"


class BookingPayment(models.Model):
    class PaymentMethod(models.TextChoices):
        CASH = 'CASH', 'Cash'
        BANK_TRANSFER = 'BANK_TRANSFER', 'Bank Transfer'
        CREDIT_CARD = 'CREDIT_CARD', 'Credit Card / POS'
        MOBILE_BANKING = 'MOBILE_BANKING', 'bKash / Nagad / Rocket'
        CHEQUE = 'CHEQUE', 'Bank Cheque'

    receipt_number = models.CharField(max_length=50, unique=True, blank=True)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=30, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    transaction_reference = models.CharField(max_length=100, blank=True, null=True)
    received_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    payment_date = models.DateField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.receipt_number:
            random_suffix = uuid.uuid4().hex[:6].upper()
            self.receipt_number = f"RCP-{random_suffix}"
        super().save(*args, **kwargs)
        
        # Update booking paid & due amounts
        total_paid = sum(p.amount for p in self.booking.payments.all())
        self.booking.paid_amount = total_paid
        self.booking.save()

    def __str__(self):
        return f"{self.receipt_number}: ${self.amount} for {self.booking.booking_reference}"
