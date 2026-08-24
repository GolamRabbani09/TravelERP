import os
import sys
import django
from decimal import Decimal
import datetime
from django.utils import timezone

# Setup Django Environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'travel_erp.settings')
django.setup()

from apps.accounts.models import User, UserRole, CustomPermission, AuditLog
from apps.crm.models import Customer, PassportDetail, CustomerCommunication, CustomerDocument, CustomerType, LeadSource
from apps.packages.models import TourPackage, ItineraryDay, PackagePricingTier
from apps.bookings.models import Booking, BookingType, BookingStatus, PaymentStatus, PassengerDetail, BookingInvoice, BookingPayment
from apps.visa_management.models import VisaApplication, VisaType, VisaStatus, VisaDocumentChecklist, VisaStatusLog
from apps.flights.models import Airline, FlightBookingDetail
from apps.accounting.models import AccountTransaction, ExpenseCategory, ExpenseItem, TransactionType, PaymentCategory
from apps.hr.models import EmployeeProfile, Department, Attendance, CommissionRecord, TaskAssignment
from apps.suppliers.models import Supplier, SupplierType, SupplierPaymentVoucher

def seed():
    print("🌱 Seeding TravelERP Enterprise Database...")

    # 1. Clean existing records
    print("🧹 Cleaning old records...")
    AuditLog.objects.all().delete()
    AccountTransaction.objects.all().delete()
    ExpenseItem.objects.all().delete()
    ExpenseCategory.objects.all().delete()
    SupplierPaymentVoucher.objects.all().delete()
    Supplier.objects.all().delete()
    TaskAssignment.objects.all().delete()
    CommissionRecord.objects.all().delete()
    Attendance.objects.all().delete()
    EmployeeProfile.objects.all().delete()
    FlightBookingDetail.objects.all().delete()
    Airline.objects.all().delete()
    VisaStatusLog.objects.all().delete()
    VisaDocumentChecklist.objects.all().delete()
    VisaApplication.objects.all().delete()
    BookingPayment.objects.all().delete()
    BookingInvoice.objects.all().delete()
    PassengerDetail.objects.all().delete()
    Booking.objects.all().delete()
    PackagePricingTier.objects.all().delete()
    ItineraryDay.objects.all().delete()
    TourPackage.objects.all().delete()
    CustomerDocument.objects.all().delete()
    CustomerCommunication.objects.all().delete()
    PassportDetail.objects.all().delete()
    Customer.objects.all().delete()
    User.objects.all().delete()

    # 2. Create Core Demo Users
    print("👤 Creating Key Role Demo Users...")
    
    # 2.1 OWNER
    owner = User.objects.create_superuser(
        username='owner',
        email='owner@travelopia.com',
        password='password123',
        first_name='Golam',
        last_name='Rabbani',
        role=UserRole.OWNER,
        phone='+880 1711-000001',
        branch='Headquarters (Gulshan-2)',
        address='Road 11, Block D, Banani, Dhaka'
    )
    CustomPermission.objects.create(
        user=owner,
        can_view_financials=True,
        can_manage_bookings=True,
        can_delete_records=True,
        can_manage_staff=True,
        can_manage_packages=True,
        can_manage_visa=True,
        can_export_reports=True,
        can_manage_settings=True
    )

    # 2.2 MANAGER
    manager = User.objects.create_user(
        username='manager',
        email='manager@travelopia.com',
        password='password123',
        first_name='Tariqul',
        last_name='Islam',
        role=UserRole.MANAGER,
        phone='+880 1819-222002',
        branch='Gulshan Operations Branch',
        address='House 42, Gulshan Avenue, Dhaka'
    )
    CustomPermission.objects.create(
        user=manager,
        can_view_financials=False,
        can_manage_bookings=True,
        can_delete_records=False,
        can_manage_staff=True,
        can_manage_packages=True,
        can_manage_visa=True,
        can_export_reports=True,
        can_manage_settings=False
    )

    # 2.3 EMPLOYEE / AGENT
    agent = User.objects.create_user(
        username='agent',
        email='agent@travelopia.com',
        password='password123',
        first_name='Sumaiya',
        last_name='Akter',
        role=UserRole.EMPLOYEE,
        phone='+880 1912-333003',
        branch='Gulshan Operations Branch',
        manager=manager,
        address='Dhanmondi 27, Dhaka'
    )
    CustomPermission.objects.create(
        user=agent,
        can_view_financials=False,
        can_manage_bookings=True,
        can_delete_records=False,
        can_manage_staff=False,
        can_manage_packages=False,
        can_manage_visa=True,
        can_export_reports=False,
        can_manage_settings=False
    )

    # 2.4 ACCOUNTANT
    accountant = User.objects.create_user(
        username='accountant',
        email='accounts@travelopia.com',
        password='password123',
        first_name='Nafisa',
        last_name='Chowdhury',
        role=UserRole.ACCOUNTANT,
        phone='+880 1611-444004',
        branch='Headquarters (Gulshan-2)',
        address='Uttara Sector 7, Dhaka'
    )
    CustomPermission.objects.create(
        user=accountant,
        can_view_financials=True,
        can_manage_bookings=False,
        can_delete_records=False,
        can_manage_staff=False,
        can_manage_packages=False,
        can_manage_visa=False,
        can_export_reports=True,
        can_manage_settings=False
    )

    # 2.5 VISA OFFICER
    visa_officer = User.objects.create_user(
        username='visa_officer',
        email='visa@travelopia.com',
        password='password123',
        first_name='Mahmud',
        last_name='Hasan',
        role=UserRole.VISA_OFFICER,
        phone='+880 1515-555005',
        branch='Gulshan Operations Branch',
        manager=manager,
        address='Mirpur DOHS, Dhaka'
    )
    CustomPermission.objects.create(
        user=visa_officer,
        can_view_financials=False,
        can_manage_bookings=False,
        can_delete_records=False,
        can_manage_staff=False,
        can_manage_packages=False,
        can_manage_visa=True,
        can_export_reports=False,
        can_manage_settings=False
    )

    # 2.6 CUSTOMER PORTAL USER
    customer_user = User.objects.create_user(
        username='customer',
        email='customer@gmail.com',
        password='password123',
        first_name='Zubair',
        last_name='Ahmed',
        role=UserRole.CUSTOMER,
        phone='+880 1715-999888',
        address='House 14, Road 5, Bashundhara R/A, Dhaka'
    )

    # 3. Create HR Profiles
    print("💼 Creating HR & Employee Profiles...")
    EmployeeProfile.objects.create(
        user=manager,
        employee_id='EMP-MGR-001',
        department=Department.MANAGEMENT,
        designation='Head of Operations & Tours',
        joining_date=datetime.date(2023, 1, 15),
        base_salary=Decimal('85000.00'),
        commission_rate=Decimal('1.50'),
        emergency_contact_name='Nasreen Sultana (Wife)',
        emergency_contact_phone='+880 1711-888999',
        bank_name='Eastern Bank Ltd',
        bank_account_number='104120008892'
    )
    EmployeeProfile.objects.create(
        user=agent,
        employee_id='EMP-AGT-102',
        department=Department.SALES_OPERATIONS,
        designation='Senior Travel Consultant',
        joining_date=datetime.date(2023, 6, 1),
        base_salary=Decimal('45000.00'),
        commission_rate=Decimal('3.00'),
        emergency_contact_name='Abdul Karim (Father)',
        emergency_contact_phone='+880 1819-777666',
        bank_name='City Bank Ltd',
        bank_account_number='220130005541'
    )
    EmployeeProfile.objects.create(
        user=accountant,
        employee_id='EMP-ACC-201',
        department=Department.ACCOUNTS_FINANCE,
        designation='Senior Financial Accountant',
        joining_date=datetime.date(2023, 3, 10),
        base_salary=Decimal('60000.00'),
        commission_rate=Decimal('0.00'),
        emergency_contact_name='Farhan Chowdhury (Brother)',
        emergency_contact_phone='+880 1611-333222',
        bank_name='BRAC Bank Ltd',
        bank_account_number='150120007788'
    )
    EmployeeProfile.objects.create(
        user=visa_officer,
        employee_id='EMP-VIS-301',
        department=Department.VISA_PROCESSING,
        designation='Lead Visa Documentation Specialist',
        joining_date=datetime.date(2023, 8, 20),
        base_salary=Decimal('50000.00'),
        commission_rate=Decimal('2.00'),
        emergency_contact_name='Salma Hasan (Mother)',
        emergency_contact_phone='+880 1515-444333',
        bank_name='Dutch-Bangla Bank Ltd',
        bank_account_number='115120009966'
    )

    # 4. Create Suppliers / Partners
    print("🏨 Creating Airlines, Hotels & DMC Suppliers...")
    sup_emirates = Supplier.objects.create(
        name='Emirates Airline GSA Bangladesh',
        supplier_type=SupplierType.AIRLINE,
        contact_person='Mr. Imran Khan (Sales Head)',
        email='bd-sales@emirates.com',
        phone='+880 2 9883344',
        country='United Arab Emirates',
        credit_limit=Decimal('500000.00'),
        payable_balance=Decimal('18500.00'),
        payment_terms='Weekly BSP Settlement'
    )
    sup_hilton = Supplier.objects.create(
        name='Hilton Dubai Al Habtoor City',
        supplier_type=SupplierType.HOTEL_CHAIN,
        contact_person='Fatima Al Mansoori',
        email='reservations@hiltondubai.com',
        phone='+971 4 435 5555',
        country='United Arab Emirates',
        credit_limit=Decimal('250000.00'),
        payable_balance=Decimal('6200.00'),
        payment_terms='Net 15 Days'
    )
    sup_dmc_turkey = Supplier.objects.create(
        name='Anatolian Dreams Tour DMC Turkey',
        supplier_type=SupplierType.LOCAL_DMC,
        contact_person='Burak Demir',
        email='info@anatoliandmc.com.tr',
        phone='+90 212 555 0192',
        country='Turkey',
        credit_limit=Decimal('300000.00'),
        payable_balance=Decimal('4500.00'),
        payment_terms='Advance 50% + Balance on Arrival'
    )
    sup_vfs = Supplier.objects.create(
        name='VFS Global Visa Facilitation Center',
        supplier_type=SupplierType.VISA_AGENT,
        contact_person='Helpdesk Manager',
        email='info.vfsbd@vfshelpline.com',
        phone='+880 9606 777888',
        country='Bangladesh',
        credit_limit=Decimal('100000.00'),
        payable_balance=Decimal('1200.00'),
        payment_terms='Immediate Direct Payment'
    )

    # 5. Create Airlines
    print("✈️ Creating Global Airlines...")
    air_ek = Airline.objects.create(code='EK', name='Emirates', country='UAE', logo_url='https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=120')
    air_qr = Airline.objects.create(code='QR', name='Qatar Airways', country='Qatar', logo_url='https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=120')
    air_bg = Airline.objects.create(code='BG', name='Biman Bangladesh Airlines', country='Bangladesh', logo_url='https://images.unsplash.com/photo-1517999144091-3d9dca6d1e43?w=120')
    air_sq = Airline.objects.create(code='SQ', name='Singapore Airlines', country='Singapore', logo_url='https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=120')
    air_tk = Airline.objects.create(code='TK', name='Turkish Airlines', country='Turkey', logo_url='https://images.unsplash.com/photo-1508873696983-2df5293cb32b?w=120')

    # 6. Create CRM Customers & Passports
    print("👥 Creating CRM Customer Profiles & Passport Vault...")
    
    # 6.1 Customer 1 (Linked to Customer User)
    c1 = Customer.objects.create(
        user=customer_user,
        first_name='Zubair',
        last_name='Ahmed',
        email='customer@gmail.com',
        phone='+880 1715-999888',
        gender='MALE',
        date_of_birth=datetime.date(1989, 5, 12),
        address='House 14, Road 5, Bashundhara R/A, Dhaka',
        city='Dhaka',
        customer_type=CustomerType.VIP,
        lead_source=LeadSource.WEBSITE,
        assigned_agent=agent,
        passport_number='A04892184',
        nid_number='19892694401000214',
        notes='Frequent international business traveler. Prefers Emirates Business/Economy & 5-Star hotels.'
    )
    PassportDetail.objects.create(
        customer=c1,
        passport_number='A04892184',
        surname='Ahmed',
        given_names='Zubair',
        nationality='Bangladeshi',
        date_of_birth=datetime.date(1989, 5, 12),
        place_of_birth='Dhaka',
        issue_date=datetime.date(2021, 3, 10),
        expiry_date=datetime.date(2031, 3, 9),
        issuing_authority='DIP / Dhaka',
        is_primary=True
    )
    CustomerCommunication.objects.create(
        customer=c1,
        agent=agent,
        comm_type=CustomerCommunication.CommType.WHATSAPP,
        summary='Inquired about Dubai 5-Day Luxury Family Package',
        notes='Requested quotation for 2 adults and 1 child for upcoming Eid vacation.',
        next_follow_up_date=datetime.date.today() + datetime.timedelta(days=2)
    )

    # 6.2 Customer 2
    c2 = Customer.objects.create(
        first_name='Farzana',
        last_name='Rahman',
        email='farzana.rahman@bracu.ac.bd',
        phone='+880 1819-444555',
        gender='FEMALE',
        date_of_birth=datetime.date(1993, 8, 24),
        address='Flat 4B, Sector 4, Uttara, Dhaka',
        city='Dhaka',
        customer_type=CustomerType.INDIVIDUAL,
        lead_source=LeadSource.FACEBOOK,
        assigned_agent=agent,
        passport_number='B01239845',
        nid_number='19932694402000889'
    )
    PassportDetail.objects.create(
        customer=c2,
        passport_number='B01239845',
        surname='Rahman',
        given_names='Farzana',
        nationality='Bangladeshi',
        date_of_birth=datetime.date(1993, 8, 24),
        place_of_birth='Chittagong',
        issue_date=datetime.date(2022, 1, 14),
        expiry_date=datetime.date(2032, 1, 13),
        issuing_authority='DIP / Chittagong'
    )

    # 6.3 Customer 3
    c3 = Customer.objects.create(
        first_name='Dr. Kamal',
        last_name='Hossain',
        email='dr.kamal.cardio@squarehospital.com',
        phone='+880 1711-667788',
        gender='MALE',
        date_of_birth=datetime.date(1975, 11, 3),
        address='Dhanmondi R/A, Road 8/A, Dhaka',
        city='Dhaka',
        customer_type=CustomerType.VIP,
        lead_source=LeadSource.REFERRAL,
        assigned_agent=agent,
        passport_number='A09871234',
        nid_number='19752694403000551'
    )
    PassportDetail.objects.create(
        customer=c3,
        passport_number='A09871234',
        surname='Hossain',
        given_names='Kamal',
        nationality='Bangladeshi',
        date_of_birth=datetime.date(1975, 11, 3),
        place_of_birth='Sylhet',
        issue_date=datetime.date(2020, 5, 20),
        expiry_date=datetime.date(2030, 5, 19),
        issuing_authority='DIP / Dhaka'
    )

    # 6.4 Customer 4 (Corporate)
    c4 = Customer.objects.create(
        first_name='Tanjim',
        last_name='Hasan',
        email='tanjim@apexgroup.com.bd',
        phone='+880 1911-332211',
        gender='MALE',
        date_of_birth=datetime.date(1986, 2, 19),
        address='Gulshan-1, Dhaka',
        city='Dhaka',
        customer_type=CustomerType.CORPORATE,
        lead_source=LeadSource.WALK_IN,
        assigned_agent=agent,
        passport_number='C05544332'
    )

    # 7. Create Tour Packages & Itineraries
    print("🏖️ Creating Tour Packages & Dynamic Itineraries...")
    
    # 7.1 Dubai Tour
    pkg_dubai = TourPackage.objects.create(
        title='Dubai Luxury Experience with Desert Safari & Burj Khalifa',
        package_code='PKG-DXB-5D',
        destination='Dubai & Abu Dhabi',
        country='United Arab Emirates',
        duration_days=5,
        duration_nights=4,
        base_price=Decimal('1250.00'),
        discount_price=Decimal('1150.00'),
        total_seats=40,
        booked_seats=28,
        start_date=datetime.date.today() + datetime.timedelta(days=15),
        end_date=datetime.date.today() + datetime.timedelta(days=20),
        image_url='https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
        overview='Experience the pinnacle of luxury with 4 nights in a 5-star Dubai hotel, thrilling red dune 4x4 desert safari with BBQ dinner, Burj Khalifa 124th-floor observatory tickets, Dubai Marina yacht cruise, and Abu Dhabi Grand Mosque day tour.',
        inclusions="Return Air Ticket on Emirates Airline\n4 Nights at Hilton Habtoor City 5-Star Hotel\nDaily Buffet Breakfast\nRed Dune Desert Safari with BBQ Dinner & Tanoura Show\nBurj Khalifa 124th Floor At The Top Ticket\nDubai Marina Luxury Dhow Dinner Cruise\nFull Day Abu Dhabi Tour with Sheikh Zayed Grand Mosque\nAll Private AC Coach Airport Transfers & Sightseeing\nDedicated English-Speaking Tour Guide",
        exclusions="UAE Tourist Visa Fee ($110)\nTourism Dirham Fee at Hotel\nPersonal Shopping and Lunch/Dinners not specified\nTravel Insurance",
        hotel_details="Hilton Dubai Al Habtoor City (5-Star Luxury)",
        transport_details="Luxury AC VIP Tourist Coach (Mercedes Benz Sprinter)",
        is_featured=True
    )
    ItineraryDay.objects.create(tour_package=pkg_dubai, day_number=1, title='Arrival in Dubai & Marina Dhow Cruise', description='Arrival at Dubai International Airport (DXB). Meet & greet by tour representative. Transfer to 5-star hotel and check-in. Evening transfer to Dubai Marina for romantic 2-hour Marina Dhow Cruise with international buffet dinner.', meals='Dinner', stay_hotel='Hilton Dubai Al Habtoor City')
    ItineraryDay.objects.create(tour_package=pkg_dubai, day_number=2, title='Dubai City Tour & Burj Khalifa At The Top', description='Half-day city tour covering Dubai Frame, Palm Jumeirah, Atlantis Photo Stop, and Gold Souk. Afternoon visit to Dubai Mall and ascent to the 124th floor of Burj Khalifa for breathtaking panoramic city views.', meals='Breakfast', stay_hotel='Hilton Dubai Al Habtoor City')
    ItineraryDay.objects.create(tour_package=pkg_dubai, day_number=3, title='Thrilling Red Dune Desert Safari with BBQ', description='Morning at leisure for shopping. 3:00 PM pickup for thrilling 4x4 Land Cruiser dune bashing in the Lahbab red dunes, camel riding, sandboarding, falcon photography, and sunset BBQ buffet dinner with live Belly Dance and Tanoura show.', meals='Breakfast, BBQ Dinner', stay_hotel='Hilton Dubai Al Habtoor City')
    ItineraryDay.objects.create(tour_package=pkg_dubai, day_number=4, title='Abu Dhabi Full-Day Cultural Excursion', description='Day trip to Abu Dhabi capital. Visit the majestic Sheikh Zayed Grand Mosque, Emirates Palace photo stop, Heritage Village, and drive through Yas Island Ferrari World.', meals='Breakfast, Lunch', stay_hotel='Hilton Dubai Al Habtoor City')
    ItineraryDay.objects.create(tour_package=pkg_dubai, day_number=5, title='Souk Shopping & Departure to Dhaka', description='Breakfast at hotel. Free time for last-minute shopping at Mall of the Emirates or Meena Bazaar. Timely private transfer to DXB Airport for departure flight to Dhaka.', meals='Breakfast', stay_hotel='Departure')
    PackagePricingTier.objects.create(tour_package=pkg_dubai, tier_name='Adult (Twin/Double Sharing)', price=Decimal('1150.00'), description='Standard per adult in twin room')
    PackagePricingTier.objects.create(tour_package=pkg_dubai, tier_name='Child with Bed (2-11 Years)', price=Decimal('890.00'), description='Includes extra rollaway bed & meals')
    PackagePricingTier.objects.create(tour_package=pkg_dubai, tier_name='Single Room Supplement', price=Decimal('1550.00'), description='Private room occupancy')

    # 7.2 Turkey Tour
    pkg_turkey = TourPackage.objects.create(
        title='Magical Turkey: Istanbul, Cappadocia & Pamukkale',
        package_code='PKG-TURK-8D',
        destination='Istanbul, Cappadocia, Pamukkale',
        country='Turkey',
        duration_days=8,
        duration_nights=7,
        base_price=Decimal('1850.00'),
        discount_price=Decimal('1750.00'),
        total_seats=30,
        booked_seats=18,
        start_date=datetime.date.today() + datetime.timedelta(days=25),
        end_date=datetime.date.today() + datetime.timedelta(days=33),
        image_url='https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800',
        overview='Discover the crossroads of Europe and Asia. Explore Istanbul Sultanahmet, Hagia Sophia, Blue Mosque, Bosphorus Cruise, dreamy cave hotels and sunrise Hot Air Balloon ride over Cappadocia fairy chimneys, and the thermal white terraces of Pamukkale.',
        inclusions="Turkish Airlines International & Domestic Flights\n7 Nights 4-Star & Boutique Cave Hotel Stay\nDaily Breakfast & 4 Lunches\nCappadocia Hot Air Balloon Watching & Underground City Tour\nBosphorus Sunset Yacht Cruise with Turkish Folk Show\nPamukkale Hierapolis & Cotton Castle Thermal Springs Tour\nAll Sightseeing with Licensed Government Tour Guides",
        exclusions="Turkey eVisa/Sticker Visa ($80)\nHot Air Balloon Ride Flight Ticket ($180)\nPersonal Shopping & Dinners",
        hotel_details="Crown Plaza Istanbul Old City & Cappadocia Cave Suites",
        transport_details="Domestic Flights + Deluxe AC Mercedes Tour Bus",
        is_featured=True
    )
    ItineraryDay.objects.create(tour_package=pkg_turkey, day_number=1, title='Welcome to Historic Istanbul', description='Arrival at Istanbul New Airport (IST). Meet guide, transfer to Old City hotel. Relax and evening stroll along Taksim Square and Istiklal Street.', meals='Dinner', stay_hotel='Crown Plaza Istanbul')
    ItineraryDay.objects.create(tour_package=pkg_turkey, day_number=2, title='Imperial Ottoman & Byzantine Heritage', description='Full day tour: Hagia Sophia, Blue Mosque, Hippodrome, Topkapi Palace, and Grand Bazaar with over 4,000 shops.', meals='Breakfast, Lunch', stay_hotel='Crown Plaza Istanbul')
    ItineraryDay.objects.create(tour_package=pkg_turkey, day_number=3, title='Flight to Cappadocia & Goreme Open Air Museum', description='Morning domestic flight to Nevsehir/Kayseri Cappadocia. Visit Goreme Open Air Museum, Pasabag Monks Valley, and check into unique boutique cave hotel.', meals='Breakfast, Dinner', stay_hotel='Cappadocia Cave Suites')
    ItineraryDay.objects.create(tour_package=pkg_turkey, day_number=4, title='Hot Air Ballooning & Derinkuyu Underground City', description='Early morning sunrise Hot Air Balloon experience. Later explore Derinkuyu Underground City 85 meters below ground and hike through Pigeon Valley.', meals='Breakfast, Lunch', stay_hotel='Cappadocia Cave Suites')

    # 7.3 Umrah Package
    pkg_umrah = TourPackage.objects.create(
        title='Premium 5-Star Umrah Package with Clock Tower Hotel',
        package_code='PKG-UMR-14D',
        destination='Makkah & Madinah',
        country='Saudi Arabia',
        duration_days=14,
        duration_nights=13,
        base_price=Decimal('2400.00'),
        discount_price=Decimal('2250.00'),
        total_seats=50,
        booked_seats=39,
        start_date=datetime.date.today() + datetime.timedelta(days=10),
        end_date=datetime.date.today() + datetime.timedelta(days=24),
        image_url='https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800',
        overview='Perform your holy Umrah pilgrimage with ultimate comfort. 7 nights in Makkah Swissotel Clock Tower (Zero meter from Haram) and 6 nights in Madinah Pullman Zamzam hotel with guided Ziyarah in both holy cities.',
        inclusions="Direct Return Air Ticket on Saudia / Biman\nSaudi Tourist/Umrah Visa with Full Medical Insurance\n7 Nights Makkah Swissotel Clock Tower (Direct Haram View)\n6 Nights Madinah Pullman Zamzam Hotel (Steps from Gate 333)\nDaily International Buffet Breakfast\nPrivate VIP GMC Yukon / Coach Transport for All Routes\nComprehensive Holy Ziyarah in Makkah (Jabal Al-Noor, Mina, Arafat) & Madinah (Masjid Quba, Mount Uhud)\nExperienced Muallim Guide for Umrah Rituals",
        exclusions="Lunch & Dinner\nLaundry & Room Service\nSpecial Wheelchair Services",
        hotel_details="Swissotel Makkah (Clock Tower) & Pullman Zamzam Madinah",
        transport_details="VIP High-Speed Haramain Train & GMC Yukon",
        is_featured=True
    )

    # 8. Create Unified Bookings, Invoices & Payments
    print("🧾 Creating Active Bookings, Invoices & Payment Transactions...")
    
    # 8.1 Booking 1: Zubair Ahmed -> Dubai Luxury Tour (Confirmed, Partially Paid)
    bk1 = Booking.objects.create(
        booking_reference='BK-DXB-9021',
        customer=c1,
        booking_type=BookingType.TOUR_PACKAGE,
        tour_package=pkg_dubai,
        assigned_agent=agent,
        travel_date=datetime.date.today() + datetime.timedelta(days=15),
        return_date=datetime.date.today() + datetime.timedelta(days=20),
        number_of_passengers=3,
        total_amount=Decimal('3190.00'),  # 2 adults (1150*2) + 1 child (890)
        discount_amount=Decimal('100.00'),
        net_amount=Decimal('3090.00'),
        paid_amount=Decimal('2000.00'),
        due_amount=Decimal('1090.00'),
        payment_status=PaymentStatus.PARTIALLY_PAID,
        booking_status=BookingStatus.CONFIRMED,
        destination='Dubai, UAE',
        hotel_name='Hilton Dubai Al Habtoor City',
        flight_pnr='EK89X4',
        notes='Client requested non-smoking adjoining rooms on high floor.'
    )
    PassengerDetail.objects.create(booking=bk1, full_name='Zubair Ahmed', gender='MALE', passenger_type='ADULT', passport_number='A04892184', seat_number='14A')
    PassengerDetail.objects.create(booking=bk1, full_name='Nusrat Zubair (Wife)', gender='FEMALE', passenger_type='ADULT', passport_number='B09923412', seat_number='14B')
    PassengerDetail.objects.create(booking=bk1, full_name='Aayan Ahmed (Son)', gender='MALE', passenger_type='CHILD', passport_number='C01188334', seat_number='14C')
    
    BookingInvoice.objects.create(
        invoice_number='INV-2026-0081',
        booking=bk1,
        invoice_date=datetime.date.today() - datetime.timedelta(days=5),
        due_date=datetime.date.today() + datetime.timedelta(days=10),
        subtotal=Decimal('3190.00'),
        discount_amount=Decimal('100.00'),
        grand_total=Decimal('3090.00'),
        paid_amount=Decimal('2000.00'),
        due_amount=Decimal('1090.00'),
        is_issued=True
    )
    BookingPayment.objects.create(
        receipt_number='RCP-2026-0045',
        booking=bk1,
        amount=Decimal('2000.00'),
        payment_method=BookingPayment.PaymentMethod.BANK_TRANSFER,
        transaction_reference='EBL-TXN-8849201',
        received_by=accountant,
        notes='Advance booking deposit received in Eastern Bank Ltd.'
    )
    # Accounting Ledger entry for Booking 1
    AccountTransaction.objects.create(
        voucher_number='TRX-INC-2026-01',
        transaction_type=TransactionType.CUSTOMER_PAYMENT,
        category=PaymentCategory.INCOME,
        amount=Decimal('2000.00'),
        payment_method=AccountTransaction.PaymentMethod.BANK_TRANSFER,
        account_head='Tour Package Revenue (Dubai)',
        party_name='Zubair Ahmed',
        reference_id='BK-DXB-9021',
        recorded_by=accountant,
        transaction_date=datetime.date.today() - datetime.timedelta(days=5),
        notes='Deposit for Dubai Family Tour Booking'
    )
    # Commission Record for Agent
    CommissionRecord.objects.create(
        employee=agent,
        booking=bk1,
        amount=Decimal('92.70'),  # 3% of 3090
        rate_percentage=Decimal('3.00'),
        is_paid=False,
        notes='Earned commission for Dubai 3-Pax Booking'
    )

    # 8.2 Booking 2: Farzana Rahman -> Turkey Tour (Confirmed, Fully Paid)
    bk2 = Booking.objects.create(
        booking_reference='BK-TUR-5512',
        customer=c2,
        booking_type=BookingType.TOUR_PACKAGE,
        tour_package=pkg_turkey,
        assigned_agent=agent,
        travel_date=datetime.date.today() + datetime.timedelta(days=25),
        return_date=datetime.date.today() + datetime.timedelta(days=33),
        number_of_passengers=2,
        total_amount=Decimal('3500.00'),
        discount_amount=Decimal('0.00'),
        net_amount=Decimal('3500.00'),
        paid_amount=Decimal('3500.00'),
        due_amount=Decimal('0.00'),
        payment_status=PaymentStatus.PAID,
        booking_status=BookingStatus.CONFIRMED,
        destination='Istanbul & Cappadocia, Turkey',
        hotel_name='Cappadocia Cave Suites',
        flight_pnr='TK71A2'
    )
    PassengerDetail.objects.create(booking=bk2, full_name='Farzana Rahman', gender='FEMALE', passenger_type='ADULT', passport_number='B01239845')
    PassengerDetail.objects.create(booking=bk2, full_name='Tanzeem Rahman (Husband)', gender='MALE', passenger_type='ADULT', passport_number='A07765431')
    BookingInvoice.objects.create(
        invoice_number='INV-2026-0082',
        booking=bk2,
        invoice_date=datetime.date.today() - datetime.timedelta(days=8),
        due_date=datetime.date.today() - datetime.timedelta(days=1),
        subtotal=Decimal('3500.00'),
        grand_total=Decimal('3500.00'),
        paid_amount=Decimal('3500.00'),
        due_amount=Decimal('0.00')
    )
    BookingPayment.objects.create(
        receipt_number='RCP-2026-0046',
        booking=bk2,
        amount=Decimal('3500.00'),
        payment_method=BookingPayment.PaymentMethod.CREDIT_CARD,
        transaction_reference='VISA-POS-993821',
        received_by=accountant,
        notes='Full payment swiped via City Bank POS.'
    )
    AccountTransaction.objects.create(
        voucher_number='TRX-INC-2026-02',
        transaction_type=TransactionType.CUSTOMER_PAYMENT,
        category=PaymentCategory.INCOME,
        amount=Decimal('3500.00'),
        payment_method=AccountTransaction.PaymentMethod.CREDIT_CARD,
        account_head='Tour Package Revenue (Turkey)',
        party_name='Farzana Rahman',
        reference_id='BK-TUR-5512',
        recorded_by=accountant,
        transaction_date=datetime.date.today() - datetime.timedelta(days=8)
    )
    CommissionRecord.objects.create(
        employee=agent,
        booking=bk2,
        amount=Decimal('105.00'),
        rate_percentage=Decimal('3.00'),
        is_paid=True,
        paid_date=datetime.date.today() - datetime.timedelta(days=1),
        notes='Paid along with last payroll'
    )

    # 8.3 Booking 3: Dr. Kamal Hossain -> Flight Ticket to London (Completed)
    bk3 = Booking.objects.create(
        booking_reference='BK-FLT-1109',
        customer=c3,
        booking_type=BookingType.FLIGHT,
        assigned_agent=agent,
        travel_date=datetime.date.today() + datetime.timedelta(days=5),
        return_date=datetime.date.today() + datetime.timedelta(days=18),
        number_of_passengers=1,
        total_amount=Decimal('1450.00'),
        discount_amount=Decimal('50.00'),
        net_amount=Decimal('1400.00'),
        paid_amount=Decimal('1400.00'),
        due_amount=Decimal('0.00'),
        payment_status=PaymentStatus.PAID,
        booking_status=BookingStatus.CONFIRMED,
        destination='London Heathrow (LHR), UK',
        flight_pnr='QR903P',
        notes='Qatar Airways Business Class seat allocation near aisle.'
    )
    PassengerDetail.objects.create(booking=bk3, full_name='Dr. Kamal Hossain', gender='MALE', passenger_type='ADULT', passport_number='A09871234', ticket_number='157-8899223311', seat_number='03D')
    FlightBookingDetail.objects.create(
        booking=bk3,
        pnr_number='QR903P',
        airline=air_qr,
        flight_number='QR-641 / QR-005',
        origin_airport='DAC - Hazrat Shahjalal Intl, Dhaka',
        destination_airport='LHR - London Heathrow Airport, UK',
        departure_time=timezone.now() + datetime.timedelta(days=5, hours=3),
        arrival_time=timezone.now() + datetime.timedelta(days=5, hours=14),
        cabin_class=FlightBookingDetail.CabinClass.BUSINESS,
        ticket_status=FlightBookingDetail.TicketStatus.ISSUED,
        e_ticket_number='157-8899223311',
        baggage_allowance='40 KG Check-in + 2x 7 KG Cabin'
    )
    BookingInvoice.objects.create(
        invoice_number='INV-2026-0083',
        booking=bk3,
        invoice_date=datetime.date.today() - datetime.timedelta(days=3),
        subtotal=Decimal('1450.00'),
        discount_amount=Decimal('50.00'),
        grand_total=Decimal('1400.00'),
        paid_amount=Decimal('1400.00'),
        due_amount=Decimal('0.00')
    )

    # 9. Create Visa Applications & Checklists
    print("🛂 Creating Visa Applications & Status Tracker Checklists...")
    
    # 9.1 Visa 1: Zubair Ahmed -> UAE Tourist Visa (Approved)
    v1 = VisaApplication.objects.create(
        application_id='VISA-UAE-2026-01',
        customer=c1,
        passport=c1.passports.first(),
        destination_country='United Arab Emirates',
        visa_type=VisaType.TOURIST,
        assigned_officer=visa_officer,
        status=VisaStatus.APPROVED,
        submission_date=datetime.date.today() - datetime.timedelta(days=6),
        decision_date=datetime.date.today() - datetime.timedelta(days=1),
        expiry_date=datetime.date.today() + datetime.timedelta(days=60),
        service_fee=Decimal('25.00'),
        embassy_fee=Decimal('95.00'),
        notes='30-Day Multiple Entry Tourist eVisa issued successfully.'
    )
    VisaStatusLog.objects.create(application=v1, status=VisaStatus.DOCUMENTS_VERIFIED, updated_by=visa_officer, comment='Scanned passport copy and white background photo verified.')
    VisaStatusLog.objects.create(application=v1, status=VisaStatus.SUBMITTED_TO_EMBASSY, updated_by=visa_officer, comment='Submitted to UAE GDRFA Immigration Portal.')
    VisaStatusLog.objects.create(application=v1, status=VisaStatus.APPROVED, updated_by=visa_officer, comment='eVisa received & verified. PDF sent to customer portal.')
    for doc, req in [("Passport Scan Copy", True), ("Digital Photo 35x45mm", True), ("Confirmed Air Ticket", True)]:
        VisaDocumentChecklist.objects.create(application=v1, document_name=doc, is_mandatory=req, is_submitted=True, is_verified=True)

    # 9.2 Visa 2: Dr. Kamal Hossain -> UK Standard Visitor Visa (Submitted to Embassy)
    v2 = VisaApplication.objects.create(
        application_id='VISA-UK-2026-02',
        customer=c3,
        passport=c3.passports.first(),
        destination_country='United Kingdom',
        visa_type=VisaType.TOURIST,
        assigned_officer=visa_officer,
        status=VisaStatus.SUBMITTED_TO_EMBASSY,
        embassy_appointment_date=datetime.date.today() - datetime.timedelta(days=3),
        submission_date=datetime.date.today() - datetime.timedelta(days=3),
        service_fee=Decimal('60.00'),
        embassy_fee=Decimal('150.00'),
        notes='Attending British Cardiac Society Annual Conference in London.'
    )
    VisaStatusLog.objects.create(application=v2, status=VisaStatus.DOCUMENTS_VERIFIED, updated_by=visa_officer, comment='Bank statement ($45,000 balance), Hospital NOC, and invitation verified.')
    VisaStatusLog.objects.create(application=v2, status=VisaStatus.APPOINTMENT_SCHEDULED, updated_by=visa_officer, comment='Biometrics appointment completed at VFS Global Dhaka.')
    VisaStatusLog.objects.create(application=v2, status=VisaStatus.SUBMITTED_TO_EMBASSY, updated_by=visa_officer, comment='Passport and file forwarded to UK Visas and Immigration (UKVI).')
    for doc, req in [("Original Passport", True), ("6-Month Bank Solvency & Statement", True), ("Hospital Employment NOC", True), ("Conference Invitation", True), ("Tax Return Certificate", True)]:
        VisaDocumentChecklist.objects.create(application=v2, document_name=doc, is_mandatory=req, is_submitted=True, is_verified=True)

    # 9.3 Visa 3: Farzana Rahman -> Turkey Sticker Visa (Under Review)
    v3 = VisaApplication.objects.create(
        application_id='VISA-TUR-2026-03',
        customer=c2,
        passport=c2.passports.first(),
        destination_country='Turkey',
        visa_type=VisaType.TOURIST,
        assigned_officer=visa_officer,
        status=VisaStatus.UNDER_REVIEW,
        submission_date=datetime.date.today() - datetime.timedelta(days=4),
        service_fee=Decimal('40.00'),
        embassy_fee=Decimal('80.00')
    )

    # 10. Create Office Expenses & Transactions
    print("💰 Creating Office Expenses, Payroll & Overhead Transactions...")
    cat_rent = ExpenseCategory.objects.create(name='Office Rent & Facilities', description='Office rent, utility bills, internet')
    cat_embassy = ExpenseCategory.objects.create(name='Embassy Fees & Visas', description='Direct visa fees paid to embassies & VFS')
    cat_mkt = ExpenseCategory.objects.create(name='Marketing & Digital Ads', description='Facebook ads, Google Ads, billboards')
    cat_sal = ExpenseCategory.objects.create(name='Staff Salaries & Payroll', description='Monthly salaries and bonus disbursements')

    ExpenseItem.objects.create(category=cat_rent, title='Headquarters Office Rent (August)', amount=Decimal('75000.00'), expense_date=datetime.date.today() - datetime.timedelta(days=12), vendor_payee='Gulshan Tower Property Ltd', recorded_by=accountant)
    ExpenseItem.objects.create(category=cat_mkt, title='Facebook & Instagram Ads Campaign for Eid Holiday Tours', amount=Decimal('28000.00'), expense_date=datetime.date.today() - datetime.timedelta(days=7), vendor_payee='Meta Platforms Ads', recorded_by=accountant)
    ExpenseItem.objects.create(category=cat_embassy, title='VFS Global Bulk Embassy Visa Submissions', amount=Decimal('32500.00'), expense_date=datetime.date.today() - datetime.timedelta(days=4), vendor_payee='VFS Global Dhaka', recorded_by=accountant)
    ExpenseItem.objects.create(category=cat_sal, title='Staff Payroll Disbursement (Last Month)', amount=Decimal('240000.00'), expense_date=datetime.date.today() - datetime.timedelta(days=15), vendor_payee='All Agency Employees', recorded_by=accountant)

    # 11. Create Task Assignments
    print("📋 Creating Operational Tasks & Assignments...")
    TaskAssignment.objects.create(
        title='Review US B1/B2 Visa Document Checklist for Dr. Kamal Hossain',
        description='Ensure DS-160 confirmation and 6-month bank statement are fully attested before appointment date.',
        assigned_by=manager,
        assigned_to=visa_officer,
        priority=TaskAssignment.Priority.HIGH,
        status=TaskAssignment.Status.IN_PROGRESS,
        due_date=datetime.date.today() + datetime.timedelta(days=2)
    )
    TaskAssignment.objects.create(
        title='Prepare 20-Pax Corporate Tour Quotation for Apex Group to Bangkok & Pattaya',
        description='Include 4-star hotel twin sharing, Alcazar show, Coral Island speedboat tour, and return Thai Airways flights.',
        assigned_by=manager,
        assigned_to=agent,
        priority=TaskAssignment.Priority.URGENT,
        status=TaskAssignment.Status.TODO,
        due_date=datetime.date.today() + datetime.timedelta(days=1)
    )
    TaskAssignment.objects.create(
        title='Reconcile BSP Billing Report with Emirates Airlines for Week 32',
        description='Match ticket refund deductions and submit final statement to Emirates GSA.',
        assigned_by=owner,
        assigned_to=accountant,
        priority=TaskAssignment.Priority.MEDIUM,
        status=TaskAssignment.Status.COMPLETED,
        due_date=datetime.date.today() - datetime.timedelta(days=1),
        completed_at=timezone.now() - datetime.timedelta(days=1)
    )

    # 12. Create Security Audit Logs
    print("🔒 Creating Realistic Security Audit Trail Logs...")
    AuditLog.objects.create(user=owner, action=AuditLog.ActionType.LOGIN, module='Authentication', description='Owner logged in from HQ IP (103.220.10.45)')
    AuditLog.objects.create(user=owner, action=AuditLog.ActionType.UPDATE, module='Permissions', target_id=str(manager.id), description='Updated manager operational permissions for Gulshan Branch')
    AuditLog.objects.create(user=agent, action=AuditLog.ActionType.CREATE, module='Bookings', target_id='BK-DXB-9021', description='Created Dubai 5-Day Luxury Family Package for Zubair Ahmed ($3,090.00)')
    AuditLog.objects.create(user=accountant, action=AuditLog.ActionType.CREATE, module='Payments', target_id='RCP-2026-0045', description='Collected payment receipt of $2,000.00 from Zubair Ahmed via Bank Transfer')
    AuditLog.objects.create(user=visa_officer, action=AuditLog.ActionType.STATUS_CHANGE, module='Visa Management', target_id='VISA-UAE-2026-01', description='Updated UAE Visa status to APPROVED')

    print("\n✅ Seed data creation completed successfully!")
    print("=" * 60)
    print("🔐 DEMO LOGINS:")
    print("1. 👑 Owner / Admin    : owner@travelopia.com     | password123")
    print("2. 💼 Ops Manager      : manager@travelopia.com   | password123")
    print("3. 👨‍💼 Travel Agent     : agent@travelopia.com     | password123")
    print("4. 💰 Chief Accountant : accounts@travelopia.com  | password123")
    print("5. 📋 Visa Specialist  : visa@travelopia.com      | password123")
    print("6. 👤 Customer Portal  : customer@gmail.com       | password123")
    print("=" * 60)

if __name__ == '__main__':
    seed()
