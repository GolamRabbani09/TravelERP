from django.db import models

class TourPackage(models.Model):
    title = models.CharField(max_length=200)
    package_code = models.CharField(max_length=50, unique=True)
    destination = models.CharField(max_length=150)
    country = models.CharField(max_length=100, default='International')
    duration_days = models.PositiveIntegerField(default=5)
    duration_nights = models.PositiveIntegerField(default=4)
    base_price = models.DecimalField(max_digits=12, decimal_places=2)
    discount_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    total_seats = models.PositiveIntegerField(default=30)
    booked_seats = models.PositiveIntegerField(default=0)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    image_url = models.CharField(max_length=500, blank=True, null=True)
    image = models.ImageField(upload_to='packages/', blank=True, null=True)
    overview = models.TextField()
    inclusions = models.TextField(help_text="Line-separated list of items included", default="Air Ticket\n4-Star Hotel\nBreakfast\nAirport Transfer\nSightseeing Tour Guide")
    exclusions = models.TextField(help_text="Line-separated list of items excluded", default="Visa Fee\nPersonal Expenses\nTips")
    hotel_details = models.TextField(blank=True, null=True, default="4-Star Deluxe Hotel (Twin Sharing)")
    transport_details = models.TextField(blank=True, null=True, default="AC Luxury Tourist Coach")
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def available_seats(self):
        return max(0, self.total_seats - self.booked_seats)

    def __str__(self):
        return f"[{self.package_code}] {self.title} - ${self.base_price}"


class ItineraryDay(models.Model):
    tour_package = models.ForeignKey(TourPackage, on_delete=models.CASCADE, related_name='itinerary_days')
    day_number = models.PositiveIntegerField()
    title = models.CharField(max_length=200)
    description = models.TextField()
    meals = models.CharField(max_length=100, default='Breakfast')
    stay_hotel = models.CharField(max_length=150, blank=True, null=True)
    activities = models.TextField(blank=True, null=True)

    class Meta:
        ordering = ['day_number']

    def __str__(self):
        return f"Day {self.day_number}: {self.title} ({self.tour_package.package_code})"


class PackagePricingTier(models.Model):
    tour_package = models.ForeignKey(TourPackage, on_delete=models.CASCADE, related_name='pricing_tiers')
    tier_name = models.CharField(max_length=100)  # e.g., 'Adult Twin Share', 'Child with Bed', 'Single Supplement'
    price = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.tier_name}: ${self.price}"
