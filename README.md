# 🌍 TravelERP — Enterprise Travel Agency ERP & RBAC Management Suite

**TravelERP** is a full-featured, enterprise-grade Travel Agency ERP Management System built with **Django REST Framework (DRF)** and **React + Tailwind CSS**. It features a strict **Multi-tier Role-Based Access Control (RBAC)** architecture providing distinct, customized dashboards for **Agency Owners**, **Operations Managers**, **Travel Agents / Staff**, **Chief Accountants**, **Visa Officers**, and **Customers (Client Portal)**.

---

## 🌐 Quick Access & System Endpoints (সরাসরি অ্যাক্সেস লিঙ্ক)

| অ্যাপ্লিকেশন / সার্ভিস | ইউআরএল (Live URL) | বিবরণ ও কাজ |
| :--- | :--- | :--- |
| ⚛️ **Frontend Web App** | 👉 **[http://localhost:5173](http://localhost:5173)** | React 18 + Tailwind SPA ইউজার ইন্টারফেস ও ড্যাশবোর্ড |
| 🐍 **Backend REST API** | 👉 **[http://127.0.0.1:8000](http://127.0.0.1:8000)** | Django REST Framework কোর ব্যাকএন্ড API এন্ডপয়েন্টস |
| 🛡️ **Django Admin Panel** | 👉 **[http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)** | ব্যাকএন্ড সুপার অ্যাডমিন ডাটাবেজ কন্ট্রোল প্যানেল |
| 🔐 **Main Login Portal** | 👉 **[http://localhost:5173/login](http://localhost:5173/login)** | সকল রোলের জন্য ইন্টারেক্টিভ পোর্টাল সিলেক্টর |

---

## 🏛️ Multi-tier Role Hierarchy & Access Matrix

```
                    👑 OWNER / SUPER ADMIN (Complete Control)
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
  💼 MANAGER (Ops)           💰 ACCOUNTANT (Finance)     📋 VISA OFFICER
        │
  ┌─────┴───────────────┐
  ▼                     ▼
👨‍💼 EMPLOYEE / AGENT    📞 SALES CONSULTANT
  │
  ▼
👤 CUSTOMER (Self-Service Portal)
```

### 5 Role-Based Dashboards:
1. **👑 Owner Executive Dashboard**: Executive financial KPIs (Gross Revenue, Net Profit Margin, Customer Receivables), 12-Month Sales & Collections trend chart, Product Revenue breakdown pie chart, Staff sales leaderboard, Best-selling tour packages, and Live Security Audit Trail.
2. **💼 Manager Operations Dashboard**: Branch operational throughput, Active tours & visa pipeline status, Team members workload distribution, and Pending booking confirmation queue with 1-click approval actions.
3. **👨‍💼 Travel Consultant / Agent Workspace**: My assigned leads/customers, Gross sales counter vs. $50,000 monthly quota gauge, Active visa cases, Earned & pending commissions meter, Interactive task checklist, and Quick Booking creator.
4. **💰 Chief Accountant Portal**: Cash inflow/outflow balance, Customer receivables & overdue tracker, Supplier payables, Expense recording, and live General Ledger Journal with interactive Profit & Loss statement.
5. **👤 Customer Travel Hub**: Active trips countdown & flight schedules, Live 8-stage Visa Embassy tracking timeline, Passport repository vault with validity indicators, and printable PDF invoices.

---

## 📦 Core Modular Architecture

| App / Module | Functionality & Features |
| :--- | :--- |
| **`accounts`** | Custom User model, JWT Authentication (SimpleJWT), Role enumeration, Granular Permission overrides (`can_view_financials`, `can_manage_staff`, etc.), and Security Audit Logging. |
| **`crm`** | Comprehensive Customer Directory, Passport Details Vault, NID records, Communication Call Logs, and Document attachments. |
| **`packages`** | Holiday Tour Catalogs, Day-by-Day Itineraries, Inclusions/Exclusions, Seat Capacities, and Pricing Tiers (Adult Twin, Child, Single Supplement). |
| **`bookings`** | Unified booking engine (Flights, Hotels, Tours, Visas), Passenger Details, Payment Receipts, Due management, and Auto-generated PDF Invoices. |
| **`visa_management`** | 8-Stage Visa Processing Pipeline, Required Document Checklists, Embassy appointment scheduler, and Status history logs. |
| **`flights`** | Flight segments, GDS PNR tracking (Amadeus, Sabre, Galileo), Airline catalogs, Baggage allowance, and E-Ticket receipts. |
| **`accounting`** | General Ledger journal, Expense Categories, Double-entry cash flow transactions, Customer Dues, and Annual P&L Reports. |
| **`hr`** | Employee directory, Department & designations, Attendance clock-in/out, Commission calculation engine, and Task delegation board. |
| **`suppliers`** | Vendor partners (Airline GSAs, Hotel chains, DMCs, Visa agents), credit limits, and Payment Voucher disbursements. |
| **`analytics`** | Aggregated analytics engine serving tailored endpoints for all 5 roles (`/api/analytics/owner/`, `/api/analytics/manager/`, etc.). |

---

## 🔐 Dedicated Role Portals & Credential Matrix

### 📋 সকল রোলের বিস্তারিত লগইন ও ড্যাশবোর্ড টেবিল (Client-Friendly Overview)

| # | রোল ও পদবী (Role Persona) | ইউজারের নাম | ইউজারনেম (Username) | ইমেইল (Email) | পাসওয়ার্ড (Password) | ডেডিকেটেড লগইন লিঙ্ক | ড্যাশবোর্ডে যা যা করতে পারবেন (Core Functions) |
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
---

## 🚀 Quick Start Guide

### 1. Backend Setup & Run (Django 5)
```bash
# From workspace root
cd backend

# Run Migrations & Seed Data (Already initialized)
../backend/venv/bin/python manage.py migrate
../backend/venv/bin/python seed_data.py

# Start Django Development Server (Runs on port 8000)
../backend/venv/bin/python manage.py runserver 0.0.0.0:8000
```

### 2. Frontend Setup & Run (React 18 + Vite)
```bash
# In a separate terminal
cd frontend

# Install dependencies (Already installed)
npm install

# Start Vite Development Server (Runs on port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser and log in with any demo account!

---

## 🛠️ Tech Stack

- **Backend**: Python 3.12, Django 5.x, Django REST Framework (DRF), SimpleJWT, CORS Headers, Pillow, ReportLab.
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React Icons, Recharts, React Router DOM, Axios.
- **Architecture**: Modular Django Apps + Dynamic RBAC Permissions + REST API + SPA.
- **Database**: SQLite (Dev) / PostgreSQL compatible.
