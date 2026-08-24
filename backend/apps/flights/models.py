from django.db import models
from apps.bookings.models import Booking

class Airline(models.Model):
    code = models.CharField(max_length=10, unique=True)
    name = models.CharField(max_length=100)
    country = models.CharField(max_length=100, default='International')
    logo_url = models.CharField(max_length=500, blank=True, null=True)

    def __str__(self):
        return f"{self.name} ({self.code})"


class FlightBookingDetail(models.Model):
    class GDSType(models.TextChoices):
        AMADEUS = 'AMADEUS', 'Amadeus GDS'
        SABRE = 'SABRE', 'Sabre GDS'
        GALILEO = 'GALILEO', 'Galileo / Travelport'
        DIRECT_PORTAL = 'DIRECT_PORTAL', 'Airline Portal / Direct'

    class CabinClass(models.TextChoices):
        ECONOMY = 'ECONOMY', 'Economy Class'
        PREMIUM_ECONOMY = 'PREMIUM_ECONOMY', 'Premium Economy'
        BUSINESS = 'BUSINESS', 'Business Class'
        FIRST = 'FIRST', 'First Class'

    class TicketStatus(models.TextChoices):
        BOOKED = 'BOOKED', 'PNR Created / Booked'
        ISSUED = 'ISSUED', 'Ticket Issued (Live)'
        VOIDED = 'VOIDED', 'Voided'
        REISSUED = 'REISSUED', 'Reissued / Modified'
        REFUNDED = 'REFUNDED', 'Refunded'

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, null=True, blank=True, related_name='flight_details')
    pnr_number = models.CharField(max_length=20, unique=True)
    gds_type = models.CharField(max_length=30, choices=GDSType.choices, default=GDSType.AMADEUS)
    airline = models.ForeignKey(Airline, on_delete=models.SET_NULL, null=True, related_name='flights')
    flight_number = models.CharField(max_length=50)
    origin_airport = models.CharField(max_length=150)
    destination_airport = models.CharField(max_length=150)
    departure_time = models.DateTimeField()
    arrival_time = models.DateTimeField()
    cabin_class = models.CharField(max_length=30, choices=CabinClass.choices, default=CabinClass.ECONOMY)
    ticket_status = models.CharField(max_length=30, choices=TicketStatus.choices, default=TicketStatus.ISSUED)
    e_ticket_number = models.CharField(max_length=50, blank=True, null=True)
    baggage_allowance = models.CharField(max_length=100, default='30 KG Check-in + 7 KG Cabin')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-departure_time']

    def __str__(self):
        return f"{self.pnr_number} - {self.flight_number} ({self.origin_airport} -> {self.destination_airport})"
