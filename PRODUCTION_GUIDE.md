# 🌍 TravelERP — Production Deployment, Architecture & User Manual

**TravelERP** is an enterprise-grade Travel Agency ERP & Multi-tier Role-Based Access Control (RBAC) Management Suite built with **Django REST Framework (DRF)** and **React 18 + Tailwind CSS**.

---

## 🌐 Quick Access & System Endpoints (সরাসরি অ্যাক্সেস লিঙ্ক)

| অ্যাপ্লিকেশন / সার্ভিস | ইউআরএল (Live URL) | বিবরণ ও কাজ |
| :--- | :--- | :--- |
| ⚛️ **Frontend Web App** | 👉 **[http://localhost:5173](http://localhost:5173)** | React 18 + Tailwind SPA ইউজার ইন্টারফেস ও ড্যাশবোর্ড |
| 🐍 **Backend REST API** | 👉 **[http://127.0.0.1:8000](http://127.0.0.1:8000)** | Django REST Framework কোর ব্যাকএন্ড API এন্ডপয়েন্টস |
| 🛡️ **Django Admin Panel** | 👉 **[http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)** | ব্যাকএন্ড সুপার অ্যাডমিন ডাটাবেজ কন্ট্রোল প্যানেল |
| 🔐 **Main Login Portal** | 👉 **[http://localhost:5173/login](http://localhost:5173/login)** | সকল রোলের জন্য ইন্টারেক্টিভ পোর্টাল সিলেক্টর |

---

## 📑 Table of Contents
1. [Quick Access & System Endpoints](#-quick-access--system-endpoints-সরাসরি-অ্যাক্সেস-লিঙ্ক)
2. [System Architecture & Tech Stack](#-system-architecture--tech-stack)
3. [Dedicated Role Portals & Credential Matrix](#-dedicated-role-portals--credential-matrix)
4. [Core ERP Modules & Features](#-core-erp-modules--features)
5. [Production Environment Setup (Step-by-Step)](#-production-environment-setup-step-by-step)
   - [Backend Deployment (Gunicorn + Systemd)](#1-backend-deployment-gunicorn--systemd)
   - [Frontend Production Build & Hosting](#2-frontend-production-build--hosting)
   - [Nginx Reverse Proxy & SSL Configuration](#3-nginx-reverse-proxy--ssl-configuration)
6. [Database Management & Backups](#-database-management--backups)
7. [Security & RBAC Enforcement](#-security--rbac-enforcement)
8. [System Administration & User Management](#-system-administration--user-management)

---

## 🏛️ System Architecture & Tech Stack

```
                                🌐 CLIENT BROWSERS / DEVICES
                                             │
                                             ▼
                             🔒 NGINX (Reverse Proxy & SSL)
                                ├── Port 443 / 80
                                ├── Serves React Static Assets (dist/)
                                └── Proxies /api/ & /admin/ to Gunicorn
                                             │
                      ┌──────────────────────┴──────────────────────┐
                      ▼                                             ▼
       ⚛️ React 18 SPA (Frontend)                    🐍 Django REST Framework (Backend)
       • Vite Build Engine                            • Python 3.12 + Django 5.x
       • Tailwind CSS + Lucide Icons                  • SimpleJWT Authentication
       • Recharts Analytics Engine                    • ReportLab PDF Generator
       • Axios with Auto Token Refresh                • Dynamic RBAC Permission Layer
                      │                                             │
                      └──────────────────────┬──────────────────────┘
                                             ▼
                                🗄️ PostgreSQL Database
```

---

## 🔐 Dedicated Role Portals & Credential Matrix

### 🌟 ক্লায়েন্ট ও সাধারণ ব্যবহারকারীদের জন্য সহজ নির্দেশিকা (Client-Friendly Overview)

TravelERP সিস্টেমে ট্রাভেল এজেন্সির বিভিন্ন পদের কর্মীদের কাজের সুবিধার জন্য ৬টি সম্পূর্ণ আলাদা লগইন পোর্টাল এবং ড্যাশবোর্ড তৈরি করা হয়েছে। নিচের টেবিল থেকে যেকোনো ব্যবহারকারী তার নির্ধারিত রোলে প্রবেশ করতে পারবেন:

---

### 📋 সকল রোলের বিস্তারিত লগইন ও ড্যাশবোর্ড টেবিল (Detailed Credentials & Capabilities)

| # | রোল ও পদবী (Role Persona) | ডেমো ইউজারের নাম | ইউজারনেম (Username) | ইমেইল (Email) | পাসওয়ার্ড (Password) | ডেডিকেটেড লগইন লিঙ্ক | ড্যাশবোর্ডে যা যা করতে পারবেন (Core Functions) |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **১** | **👑 Owner / Super Admin**<br>*(ট্রাভেল এজেন্সির মালিক)* | Travelopia Owner | `owner` | `owner@travelopia.com` | `password123` | [👑 Owner Portal](http://localhost:5173/login/owner) | • সম্পূর্ণ আয়ের হিসাব (Gross Revenue, Net Profit)<br>• ১২ মাসের সেলস ট্রেন্ড গ্রাফ ও লিডারবোর্ড<br>• নতুন কর্মী নিয়োগ ও পারমিশন কন্ট্রোল<br>• সম্পূর্ণ সিস্টেমের সিকিউরিটি অডিট ট্রেইল |
| **২** | **💼 Operations Manager**<br>*(অপারেশন ম্যানেজার)* | Tariqul Islam | `manager` | `manager@travelopia.com` | `password123` | [💼 Manager Portal](http://localhost:5173/login/manager) | • ব্রাঞ্চের সার্বিক ট্যুর ও টিকিট অপারেশন<br>• এজেন্টদের পেন্ডিং বুকিং ১-ক্লিকে Approve করা<br>• কর্মী ও এজেন্টদের কাজের দায়িত্ব (Tasks) বণ্টন<br>• এয়ারলাইন ও হোটেল ভেন্ডরদের তদারকি |
| **৩** | **👨‍💼 Travel Consultant / Agent**<br>*(সেলস অ্যান্ড ট্রাভেল এজেন্ট)* | Sumaiya Akter | `agent` | `agent@travelopia.com` | `password123` | [👨‍💼 Agent Portal](http://localhost:5173/login/agent) | • ক্লায়েন্টদের নতুন ফ্লাইট, হোটেল ও ট্যুর বুকিং করা<br>• নিজের আন্ডারে থাকা কাস্টমার লিড ফলো-আপ<br>• মাসিক $৫০,০০০ সেলস টার্গেট ও প্রগ্রেস গেজ<br>• অর্জিত সেলস কমিশন (Commissions) ট্র্যাকিং |
| **৪** | **💰 Chief Accountant**<br>*(প্রধান হিসাবরক্ষক)* | Mahmudul Hasan | `accountant` | `accounts@travelopia.com` | `password123` | [💰 Accountant Portal](http://localhost:5173/login/accountant) | • ক্যাশ ইনফ্লো ও আউটফ্লো ব্যালেন্স মনিটরিং<br>• কাস্টমারদের বকেয়া (Receivables) কালেকশন<br>• সাপ্লায়ারদের বিল ভাউচার ও পেমেন্ট ক্লিয়ারেন্স<br>• বাৎসরিক লাভ-ক্ষতি (P&L Report) তৈরি |
| **৫** | **📋 Visa Specialist**<br>*(ভিসা প্রসেসিং অফিসার)* | Nabila Rahman | `visa_officer` | `visa@travelopia.com` | `password123` | [📋 Visa Portal](http://localhost:5173/login/visa) | • ৮-ধাপের ভিসা আবেদন ও প্রসেসিং পাইপলাইন<br>• প্রয়োজনীয় ডকুমেন্টস ও চেকলিস্ট ভেরিফাই করা<br>• এম্বাসি ইন্টারভিউ ও বায়োমেট্রিক শিডিউল সেট<br>• পাসপোর্ট ভল্ট ও ক্লায়েন্ট ডকুমেন্ট যাচাই |
| **৬** | **👤 Customer / Client**<br>*(ভ্রমণকারী / সাধারণ গ্রাহক)* | Rafiqul Alam | `customer` | `customer@gmail.com` | `password123` | [👤 Customer Portal](http://localhost:5173/login/customer) | • নিজের আসন্ন ট্যুর ও ফ্লাইট শিডিউল দেখা<br>• ভিসার বর্তমান অবস্থা (Live 8-Step Tracker)<br>• ট্রিপের অফিশিয়াল PDF ইনভয়েস ও রিসিট ডাউনলোড<br>• পাসপোর্ট ও এনআইডি ভল্ট অ্যাক্সেস |

---

### 🛡️ কার কী পাওয়ার ও অ্যাক্সেস রয়েছে (Access & Permissions Matrix)

| রোল (Role) | লাভ-ক্ষতি ও ফিনান্সিয়াল রিপোর্ট | বুকিং কনফার্মেশন (Approve) | নতুন বুকিং এন্ট্রি | ভিসা প্রসেসিং | কর্মী ম্যানেজমেন্ট | সিকিউরিটি অডিট | কাস্টমার সেলফ-সার্ভিস |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **👑 Owner (মালিক)** | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | 👁️ যেকোনো রোলের ভিউ দেখতে পারবেন |
| **💼 Manager (ম্যানেজার)** | ❌ রেস্ট্রিক্টেড | ✅ ১-ক্লিকে Approve | ✅ সম্পূর্ণ | ✅ সম্পূর্ণ | ⚠️ টাস্ক অ্যাসাইন | ❌ রেস্ট্রিক্টেড | ❌ কোনো অ্যাক্সেস নেই |
| **👨‍💼 Agent (এজেন্ট)** | ❌ কোনো অ্যাক্সেস নেই | ❌ (পেন্ডিং হিসেবে থাকবে) | ✅ শুধু নিজের বুকিং | 👁️ শুধু ট্র্যাক করতে পারবে | ❌ | ❌ | ❌ কোনো অ্যাক্সেস নেই |
| **💰 Accountant (হিসাবরক্ষক)** | ✅ সম্পূর্ণ আর্থিক হিসাব | ❌ | ❌ | ❌ | ⚠️ বেতন ও কমিশন | ❌ | ❌ কোনো অ্যাক্সেস নেই |
| **📋 Visa Specialist (ভিসা অফিসার)** | ❌ কোনো অ্যাক্সেস নেই | ❌ | ❌ | ✅ সম্পূর্ণ ৮-স্টেপ | ⚠️ নিজের টাস্ক | ❌ | ❌ কোনো অ্যাক্সেস নেই |
| **👤 Customer (গ্রাহক)** | ❌ কোনো অ্যাক্সেস নেই | ❌ | ⚠️ বুকিং রিকোয়েস্ট | 👁️ শুধু নিজের ভিসা | ❌ | ❌ | ✅ সম্পূর্ণ ট্রিপ ও ইনভয়েস হাব |

---

> 💡 **সহজ লগইন টিপস:**
> ১. যেকোনো পোর্টালে **Username** (যেমন `agent`) অথবা **Email** (যেমন `agent@travelopia.com`) যেকোনো একটি লিখলেই লগইন করা যাবে।
> ২. সবার প্রাথমিক পাসওয়ার্ড হলো: **`password123`**
> ৩. আলাদা ইউজারের কাজ টেস্ট করার জন্য অন্য ব্রাউজার বা **Incognito / Private Window** ব্যবহার করা সুবিধাজনক।


## 📦 Core ERP Modules & Features

### 1. 👥 Customer Relationship Management (`apps/crm`)
- **Customer Directory**: Unified records for Individual, Corporate, and Group clients.
- **Digital Passport Vault**: Passport number, expiration date, issuing country, and validity alerts.
- **NID & Document Repository**: Secure storage of client identification and travel visas.
- **Communication Logs**: Record phone calls, emails, and WhatsApp inquiries.

### 2. 🏖️ Holiday Tour Packages (`apps/packages`)
- **Tour Inventory**: Multi-destination itineraries with day-by-day sightseeing schedules.
- **Pricing Matrix**: Adult twin-sharing, child with/without bed, and single supplement pricing tiers.
- **Inclusions & Exclusions**: Automated itinerary builder with amenity checklists.
- **Seat Capacity Management**: Real-time group capacity tracking and cutoff dates.

### 3. 🎫 Unified Booking Engine & Invoices (`apps/bookings`)
- **Multi-Product Booking**: Flights, Hotels, Tour Packages, and Visa processing in a single file.
- **Payment Processing**: Multi-tranche payments (Cash, Bank Transfer, Card, Mobile Banking).
- **Auto PDF Invoices**: Branded, printable PDF receipts generated dynamically with ReportLab.
- **Due Tracker**: Automated tracking of overdue customer balances and collection status.

### 4. 🛂 8-Stage Visa Processing Pipeline (`apps/visa_management`)
- **8-Stage Workflow**:
  `1. DOCUMENTS_PENDING` ➔ `2. DOCUMENTS_VERIFIED` ➔ `3. APPOINTMENT_SCHEDULED` ➔ `4. SUBMITTED_TO_EMBASSY` ➔ `5. UNDER_REVIEW` ➔ `6. APPROVED` / `REJECTED` ➔ `7. DELIVERED`.
- **Document Checklist**: Mandatory requirement check per destination country.
- **Embassy Scheduler**: Interview and biometric date tracker with automated client alerts.

### 5. ✈️ Flights & GDS PNR Management (`apps/flights`)
- **GDS Support**: Amadeus, Sabre, and Galileo PNR reference tracking.
- **Flight Segments**: Multi-leg itinerary tracking (Departure, Arrival, Airline, Terminal, Baggage allowance).
- **E-Ticket Issuance**: Client e-ticket record keeping with supplier cost vs. client selling price.

### 6. 📊 Accounting, Ledger & P&L (`apps/accounting`)
- **Double-Entry General Ledger**: Journal entries for all financial inflows and outflows.
- **Customer Receivables**: Live monitoring of outstanding dues.
- **Supplier Payables**: Airline GSA and DMC vendor invoice clearance.
- **Profit & Loss Statement**: Interactive annual and monthly P&L reporting.

### 7. 👔 HR, Staff & Dynamic Permissions (`apps/hr` & `apps/accounts`)
- **Staff Directory**: Branch allocation, department designations, and reporting hierarchies.
- **Granular Permissions**: Individual switches for `can_view_financials`, `can_manage_bookings`, `can_delete_records`, `can_manage_staff`, `can_export_reports`.
- **Commission Calculator**: Automatic agent sales commission calculation and disbursement tracking.

### 8. 🛡️ Security & Audit Trail (`apps/accounts`)
- **Tamper-Evident Audit Logging**: Every login, booking creation, status alteration, and financial transaction is logged with User ID, Timestamp, IP Address, and Change Delta.

---

## 🚀 Production Environment Setup (Step-by-Step)

### Prerequisites (Ubuntu 22.04 / 24.04 LTS Recommended)
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv postgresql postgresql-contrib nginx certbot python3-certbot-nginx git nodejs npm
```

---

### 1. Backend Deployment (Gunicorn + Systemd)

#### Step 1.1: Clone & Setup Python Virtual Environment
```bash
cd /var/www/
git clone <YOUR_REPO_URL> travel-erp
cd travel-erp/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
pip install gunicorn psycopg2-binary
```

#### Step 1.2: Environment Variables (`.env`)
Create `/var/www/travel-erp/backend/.env`:
```env
DEBUG=False
SECRET_KEY=your-super-strong-production-secret-key-replace-this-now!
ALLOWED_HOSTS=erp.yourdomain.com,api.yourdomain.com,127.0.0.1,localhost

# PostgreSQL Database
DATABASE_URL=postgres://travelerp_user:SecurePassword123@localhost:5432/travelerp_prod

# CORS Settings
CORS_ALLOWED_ORIGINS=https://erp.yourdomain.com,https://www.yourdomain.com
```

#### Step 1.3: Run Migrations & Collect Static Files
```bash
python manage.py migrate
python manage.py collectstatic --noinput
python seed_data.py   # Optional: Seeds initial demo accounts & packages
```

#### Step 1.4: Configure Systemd Service
Create `/etc/systemd/system/travelerp-backend.service`:
```ini
[Unit]
Description=TravelERP Django Backend Gunicorn Daemon
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/travel-erp/backend
ExecStart=/var/www/travel-erp/backend/venv/bin/gunicorn \
          --access-logfile /var/log/gunicorn/travelerp-access.log \
          --error-logfile /var/log/gunicorn/travelerp-error.log \
          --workers 4 \
          --bind 127.0.0.1:8000 \
          travel_erp.wsgi:application

Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
sudo mkdir -p /var/log/gunicorn
sudo chown -R www-data:www-data /var/log/gunicorn
sudo systemctl daemon-reload
sudo systemctl start travelerp-backend
sudo systemctl enable travelerp-backend
```

---

### 2. Frontend Production Build & Hosting

#### Step 2.1: Build Production Bundle
```bash
cd /var/www/travel-erp/frontend

# Install dependencies
npm install

# Build optimized production bundle
npm run build
```
This outputs optimized static files to `/var/www/travel-erp/frontend/dist/`.

---

### 3. Nginx Reverse Proxy & SSL Configuration

Create `/etc/nginx/sites-available/travelerp`:
```nginx
server {
    server_name erp.yourdomain.com;

    # Root directory for React build
    root /var/www/travel-erp/frontend/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    # React Frontend SPA Routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Django Backend API Reverse Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Django Admin Panel
    location /admin/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static Files for Django Admin
    location /static/ {
        alias /var/www/travel-erp/backend/staticfiles/;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }

    # Media Files (Uploaded Avatars, Passports)
    location /media/ {
        alias /var/www/travel-erp/backend/media/;
        expires 30d;
        add_header Cache-Control "private";
    }
}
```

Enable site & test configuration:
```bash
sudo ln -s /etc/nginx/sites-available/travelerp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Step 3.2: Enable Free SSL Certificate (HTTPS)
```bash
sudo certbot --nginx -d erp.yourdomain.com
```

---

## 🗄️ Database Management & Backups

### PostgreSQL Setup
```bash
sudo -u postgres psql
```
```sql
CREATE DATABASE travelerp_prod;
CREATE USER travelerp_user WITH PASSWORD 'SecurePassword123';
ALTER ROLE travelerp_user SET client_encoding TO 'utf8';
ALTER ROLE travelerp_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE travelerp_user SET timezone TO 'Asia/Dhaka';
GRANT ALL PRIVILEGES ON DATABASE travelerp_prod TO travelerp_user;
\q
```

### Automated Daily Database Backup Script
Create `/usr/local/bin/backup-travelerp.sh`:
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/travelerp"
DATE=$(date +'%Y-%m-%d_%H%M%S')
mkdir -p $BACKUP_DIR

pg_dump -U travelerp_user -h localhost travelerp_prod | gzip > "$BACKUP_DIR/travelerp_db_$DATE.sql.gz"

# Keep only last 14 days of backups
find $BACKUP_DIR -type f -name "*.sql.gz" -mtime +14 -exec rm {} \;
```
Set cron job for 2:00 AM daily:
```bash
crontab -e
0 2 * * * /usr/local/bin/backup-travelerp.sh
```

---

## 🛡️ Security & RBAC Enforcement

1. **JWT Expiration & Auto-Refresh**: Access tokens expire every 24 hours; Refresh tokens rotate automatically.
2. **Strict Object-Level Permissions**: Employees can only view bookings and leads assigned to them.
3. **Financial Protection**: Only users with `can_view_financials=True` or `OWNER` / `ACCOUNTANT` role can view ledger entries and profit margins.
4. **Audit Trail Logging**: Changes to bookings, payments, and system roles trigger an immutable `AuditLog` entry.

---

## 👥 System Administration & User Management

### How to Create New Employees & Assign Roles:
1. Log in to **👑 Owner Dashboard** (`/dashboard/owner`).
2. Navigate to **"Staff & Dynamic Permissions"** (`/hr/staff`).
3. Click **"+ Add New Staff"**, enter user details and select their role (`Manager`, `Travel Agent`, `Accountant`, `Visa Officer`).
4. Toggle granular custom permissions (`Can View Financials`, `Can Manage Visa`, etc.).

### Password Management:
- Administrators can reset user passwords from `/hr/staff` or the Django Admin at `/admin/`.
- Default pre-seeded demo accounts all use password: `password123`.

---

© 2026 TravelERP Inc. All rights reserved. Enterprise Travel Management Suite.
