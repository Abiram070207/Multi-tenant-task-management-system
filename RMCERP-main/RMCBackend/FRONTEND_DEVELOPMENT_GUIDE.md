# RMC Hospital ERP - Frontend Development Guide

## Overview

This document provides a comprehensive overview of the **RMC Hospital ERP Backend** system, including all features, API endpoints, data models, and requirements for developing a frontend application.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [System Architecture](#system-architecture)
3. [User Roles](#user-roles)
4. [Core Modules & Features](#core-modules--features)
5. [API Endpoints Reference](#api-endpoints-reference)
6. [Data Models](#data-models)
7. [Frontend Development Requirements](#frontend-development-requirements)
8. [UI/UX Screens Checklist](#uiux-screens-checklist)

---

## Technology Stack

### Backend
- **Framework:** Spring Boot 4.0.0
- **Language:** Java 17
- **Database:** PostgreSQL
- **ORM:** Spring Data JPA / Hibernate
- **Security:** Spring Security (currently permit-all for development)
- **PDF Generation:** iText7
- **Build Tool:** Maven

### Frontend Requirements
- Any modern frontend framework (React, Angular, Vue.js, Flutter)
- HTTP client for REST API consumption
- PDF viewer capability
- Responsive design for multiple devices

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Application                    │
│  (React/Angular/Vue/Flutter)                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Spring Boot Backend (Port 8080)             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │ Controllers │ │  Services   │ │ Repositories│            │
│  └─────────────┘ └─────────────┘ └─────────────┘            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │   Entities  │ │    DTOs     │ │   Config    │            │
│  └─────────────┘ └─────────────┘ └─────────────┘            │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ JDBC
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                        │
│                  (hospital_erp)                              │
└─────────────────────────────────────────────────────────────┘
```

---

## User Roles

The system supports **5 distinct user roles**:

| Role | Code | Description |
|------|------|-------------|
| **ADMIN** | `ADMIN` | System administrator with full access |
| **Front Desk** | `FRONTDESK` | Patient registration, visit marking, admission/discharge |
| **Doctor** | `DOCTOR` | Consultation, prescriptions, lab recommendations |
| **Billing** | `BILLING` | Bill creation, payment collection |
| **Pharmacy** | `PHARMACY` | Medicine dispensing, inventory management |

### Authentication
- Base64 encoded password storage
- Role-based access control
- Login returns: `{ role, name }`

---

## Core Modules & Features

### 1. Authentication & User Management

#### Features
- User login with username/password
- User CRUD operations
- Role-based user management
- Active/inactive user status
- Doctor listing for selection

#### Endpoints
```
POST   /api/auth/login                    - Login (basic auth)
POST   /api/users/login                   - Login (with role response)
GET    /api/users                         - Get all users
POST   /api/users                         - Create user
PUT    /api/users/{id}                    - Update user
DELETE /api/users/{id}                    - Delete user
GET    /api/users/doctors                 - Get all active doctors
```

---

### 2. Patient Management

#### Features
- **Patient Registration**
  - Auto-generated UHID (Unique Health ID): `YYYY-MM-DD-####`
  - Personal details (name, age, gender, DOB, blood group)
  - Contact information (phone, address, guardian)
  - Identity documents (Aadhar, PAN)
  - Occupation and income details
  - ABHA ID (Ayushman Bharat Health Account)
  - Chief complaint
  - Visit type, category, department, unit/doctor selection

- **Patient Search**
  - Real-time search by UHID, name, or phone
  - Results limited to top 20
  - Displays admission status (OP, ADMITTED, DISCHARGED)

- **Patient Profile**
  - Complete demographic information
  - Visit history
  - Admission details (ward, bed, IP number)
  - Billing status

#### Endpoints
```
POST   /api/patients/register             - Register new patient
GET    /api/patients/search-realtime?q=   - Search patients (advanced)
GET    /api/visits/search?query=          - Search patients (basic)
```

#### Patient Fields
```java
- id (Long, auto-generated)
- uhid (String, unique, auto-generated)
- fullName (String, required)
- gender (String)
- age (Integer)
- dob (LocalDate)
- bloodGroup (String)
- phone (String)
- maritalStatus (String)
- address (String)
- guardian (String)
- registrationDate (LocalDate, auto)
- aadharCard (String)
- panNumber (String)
- ofcNumber (String)
- abhaId (String)
- occupation (String)
- income (String)
- complaint (String)
- visitType (String)
- category (String)
- department (String)
- unitOrDoctor (String)
- ward (String)
- bedNumber (String)
- admissionDate (LocalDateTime)
- dischargeDate (LocalDateTime)
- ipNo (String) - Inpatient number
- billPaid (boolean)
- admissionStatus (String: OP/ADMITTED/DISCHARGED)
```

---

### 3. Visit Management

#### Features
- **OPD Visit**
  - Mark patient visit with token number generation
  - Token format: `OPD-####`
  - Department and doctor assignment
  - Chief complaint recording
  - Visit date/time tracking

- **Admission**
  - Convert OPD to inpatient admission
  - IP number generation: `IP-#####`
  - Ward and bed assignment
  - Admission date/time tracking
  - Update patient status to "ADMITTED"

- **Discharge**
  - Mark patient as discharged
  - Discharge date/time recording
  - Generate discharge summary PDF
  - Update patient status to "DISCHARGED"

- **Visit History**
  - View all visits for a patient
  - Sort by date (newest first)
  - Visit type, department, doctor, complaint details

- **Visit Archives**
  - Historical visit records
  - Filter by date range
  - Filter by visit type (OPD/Admission)
  - Search by UHID, name, phone

#### Endpoints
```
GET    /api/visits                        - Get all visits
GET    /api/visits/search?query=          - Search patients for visit
GET    /api/visits/patient/{uhid}         - Get patient's visit history
POST   /api/visits/mark                   - Mark OPD visit or Admission
GET    /api/doctor/visits/today?doctorName= - Get today's visits for doctor

GET    /api/archives                      - Search visit archives
         Params: startDate, endDate, type, q
```

---

### 4. Doctor Consultation Module

#### Features
- **Today's Visits Dashboard**
  - View all patients assigned to doctor for the day
  - Filter by doctor name
  - Display token number, UHID, patient details
  - Show department and chief complaint
  - Filter out completed consultations (with notes)

- **Patient History**
  - View complete visit history
  - Previous consultations, notes, prescriptions
  - Date, doctor, visit type, notes, complaint

- **Consultation Notes**
  - Save consultation notes per visit
  - Retrieve existing notes
  - Mark visit as completed

- **Prescription Management**
  - Create prescriptions with multiple medicines
  - Medicine search with autocomplete
  - Dosage details:
    - Medicine name
    - Dosage (e.g., "500mg")
    - Frequency (e.g., "1-0-1")
    - Duration (e.g., "5 days")
    - Food timing (Before/After food)
    - Time of day (Morning, Afternoon, Night checkboxes)
  - Link prescription to visit ID
  - Issue status tracking (Pending/Issued)

- **Lab Test Recommendations**
  - Recommend lab tests for patients
  - Test name and price
  - Track billing status
  - View recommended tests history

- **Lab Results Review**
  - View completed lab results
  - Filter by UHID
  - Status tracking (Pending/Completed)

#### Endpoints
```
GET    /api/doctor/patients/search?q=     - Search patients
GET    /api/doctor/visits/today?doctorName= - Today's visits
GET    /api/doctor/patient/history/{uhid} - Patient visit history
GET    /api/doctor/patient/medications/{uhid} - Current medications
GET    /api/doctor/visit/medications/{visitId} - Visit-specific medications
POST   /api/doctor/visit/notes            - Save consultation notes
GET    /api/doctor/visit/notes/{visitId}  - Get consultation notes
GET    /api/doctor/medicines/search?query= - Search medicines
POST   /api/doctor/prescription           - Create prescription
POST   /api/doctor/recommend              - Add lab recommendations
GET    /api/doctor/recommendations/{uhid} - Get recommendations
GET    /api/doctor/lab-results/{uhid}     - Get lab results
```

---

### 5. Billing Module

#### Features
- **Bill Creation**
  - Generate bill from doctor recommendations
  - Multiple item billing (lab tests, pharmacy, consultation)
  - Auto-generated Billing ID: `BILL-TIMESTAMP-RANDOM`
  - Total amount calculation
  - Payment status tracking (PAID/PENDING)
  - Link items to doctor recommendations

- **Bill Items Types**
  - Lab tests
  - Pharmacy medicines (with stock deduction)
  - Walk-in pharmacy sales
  - Consultation fees
  - OPD charges

- **Payment Processing**
  - Mark recommendations as billed
  - Create lab test entries for pending tests
  - Deduct medicine stock automatically
  - Generate unique billing ID per transaction

- **Bill Verification**
  - Retrieve bill by Billing ID
  - Lab verification before test processing

#### Endpoints
```
GET    /api/billing/recommendations/{uhid} - Get unbilled recommendations
POST   /api/billing/create                - Create bill
GET    /api/billing/{billingId}           - Get bill by ID
```

#### Bill Fields
```java
- id (Long)
- billingId (String, unique, auto-generated)
- uhid (String)
- patientName (String)
- totalAmount (Double)
- billDate (LocalDateTime, auto)
- status (String: PAID/PENDING)
- items (List<BillItem>)
```

---

### 6. Pharmacy & Medicine Inventory

#### Features
- **Medicine Master**
  - Medicine name (unique)
  - Type (Tablet, Capsule, Syrup, etc.)
  - Stock quantity tracking
  - Price management

- **Inventory Management**
  - Add new medicines
  - Update medicine details
  - Delete medicines
  - Search medicines by name

- **Stock Operations**
  - Automatic stock deduction on billing
  - Support for pharmacy items in prescriptions
  - Walk-in sales support
  - Stock quantity validation

#### Endpoints
```
GET    /api/medicines                     - Get all medicines
GET    /api/medicines/search?q=           - Search medicines
POST   /api/medicines                     - Add medicine
PUT    /api/medicines/{id}                - Update medicine
DELETE /api/medicines/{id}                - Delete medicine
```

#### Medicine Fields
```java
- id (Long)
- name (String, unique, required)
- type (String: Tablet/Capsule/Syrup/etc.)
- stockQuantity (Integer, default 0)
- price (Double)
```

---

### 7. Laboratory Module

#### Features
- **Lab Test Management**
  - View pending lab tests
  - View completed lab tests
  - Test status tracking (PENDING/COMPLETED)
  - Result entry and submission
  - Completion timestamp recording

- **Test Workflow**
  1. Doctor recommends test
  2. Billing creates bill and test entry
  3. Lab receives pending test
  4. Lab technician enters results
  5. Test marked as completed
  6. Doctor can view results

- **Lab Test Fields**
  - UHID and patient name
  - Test name
  - Billing ID reference
  - Doctor name
  - Status (PENDING/COMPLETED)
  - Result (text)
  - Created and completed timestamps

#### Endpoints
```
GET    /api/lab/pending                   - Get pending tests
GET    /api/lab/completed                 - Get completed tests
POST   /api/lab/submit-result             - Submit test result
```

#### Lab Test Fields
```java
- id (Long)
- uhid (String, required)
- patientName (String, required)
- testName (String, required)
- billingId (String, required)
- doctorName (String)
- status (String: PENDING/COMPLETED, default PENDING)
- result (String, TEXT)
- createdAt (LocalDateTime, auto)
- completedAt (LocalDateTime)
```

---

### 8. Discharge Management

#### Features
- **Admitted Patients List**
  - Search admitted patients
  - Filter by UHID, name, phone, IP number
  - Display ward, bed, admission date
  - Show billing status

- **Discharge Processing**
  - Mark patient as discharged
  - Update admission status
  - Record discharge date/time

- **Discharge Summary PDF**
  - Auto-generated PDF document
  - Includes:
    - Hospital header
    - Patient details (UHID, name, age, gender, phone)
    - IP number, ward, bed
    - Admission date/time
    - Discharge date/time
    - Clinical summary (complaint, diagnosis, treatment)
    - Discharge instructions
    - Doctor signature section
  - Downloadable PDF format

#### Endpoints
```
GET    /api/discharge/admitted?query=     - Search admitted patients
POST   /api/discharge/mark                - Discharge patient
GET    /api/discharge/summary/{uhid}/pdf  - Generate discharge PDF
```

---

### 9. Prescription Management (Pharmacy View)

#### Features
- **Pending Prescriptions**
  - View all unissued prescriptions
  - Patient name, UHID, doctor, department
  - Date and status
  - Complete medication list with details

- **Issued Prescriptions**
  - View issued/dispensed prescriptions
  - Historical record
  - Filter by date range

- **Prescription Issue**
  - Mark prescription as issued
  - Prevent duplicate dispensing
  - Track issuance status

#### Endpoints
```
GET    /api/prescriptions/pending         - Get pending prescriptions
GET    /api/prescriptions/issued          - Get issued prescriptions
POST   /api/prescriptions/issue/{id}      - Issue prescription
POST   /api/prescriptions                 - Create prescription
```

---

## Data Models

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐
│   Patient   │──────<│    Visit    │
└─────────────┘  1:N  └─────────────┘
      │                      │
      │                      │
      │ 1:N                  │ 1:1
      ▼                      ▼
┌─────────────┐       ┌─────────────┐
│Prescription │       │    Bill     │
└─────────────┘       └─────────────┘
      │                      │
      │ 1:N                  │ 1:N
      ▼                      ▼
┌─────────────┐       ┌─────────────┐
│ Prescription│       │  BillItem   │
│    Item     │       └─────────────┘
└─────────────┘
      │
      │
┌─────────────┐       ┌─────────────┐
│   Medicine  │       │   LabTest   │
└─────────────┘       └─────────────┘

┌─────────────┐       ┌─────────────┐
│     User    │       │DoctorRec.   │
└─────────────┘       └─────────────┘
```

### Complete Entity List

1. **User** - System users with roles
2. **Patient** - Patient demographic and clinical data
3. **Visit** - OPD/Admission visit records
4. **VisitArchive** - Historical visit snapshots
5. **Prescription** - Prescription header
6. **PrescriptionItem** - Individual medicine items
7. **Bill** - Billing header
8. **BillItem** - Individual bill items
9. **Medicine** - Medicine inventory
10. **LabTest** - Laboratory test records
11. **DoctorRecommendation** - Doctor's test/medicine recommendations

---

## Frontend Development Requirements

### 1. Authentication Flow

```javascript
// Login Request
POST /api/users/login
{
  "username": "drjohn",
  "password": "password123"
}

// Login Response
{
  "role": "DOCTOR",
  "name": "Dr. John"
}
```

**Requirements:**
- Store role and name in session/localStorage
- Implement role-based routing
- Redirect to appropriate dashboard based on role
- Logout functionality (clear session)

### 2. API Base URL Configuration

```
Development: http://localhost:8080
Production: Configure per environment
```

### 3. CORS Configuration

Backend is configured to allow all origins (`*`). For production, restrict to specific domains.

### 4. Error Handling

Implement global error handling for:
- 401 Unauthorized - Redirect to login
- 404 Not Found - Show appropriate message
- 500 Internal Server Error - Display error toast
- Network errors - Retry mechanism

### 5. State Management

Recommended state slices:
- `auth` - User info, role, token
- `patients` - Patient list, search results
- `visits` - Current visits, history
- `prescriptions` - Pending, issued
- `medicines` - Inventory, search results
- `billing` - Bills, recommendations
- `lab` - Pending/completed tests
- `users` - User management

### 6. Form Validation

Implement validation for:
- Required fields (marked with `@Column(nullable = false)`)
- UHID format validation
- Phone number format
- Email format (if added)
- Age/DOB consistency
- Positive numeric values (price, quantity)

### 7. Date/Time Handling

- Use `LocalDate` for dates (YYYY-MM-DD)
- Use `LocalDateTime` for timestamps
- Display in user-friendly format (DD-MM-YYYY HH:mm)
- Timezone handling if multi-location

### 8. PDF Handling

- Integrate PDF viewer or download functionality
- Discharge summary PDF generation
- Future: Bill PDF, Prescription PDF, Lab Report PDF

---

## UI/UX Screens Checklist

### Authentication
- [ ] Login Screen
- [ ] Logout Confirmation

### Admin Module
- [ ] User Management Dashboard
- [ ] Create User Form
- [ ] Edit User Form
- [ ] User List Table

### Front Desk Module
- [ ] Patient Registration Form
- [ ] Patient Search Screen
- [ ] Patient Profile View
- [ ] OPD Visit Marking
- [ ] Admission Marking
- [ ] Ward/Bed Assignment
- [ ] Discharge Processing
- [ ] Visit Archives Search
- [ ] Today's Visits List

### Doctor Module
- [ ] Doctor Dashboard (Today's Visits)
- [ ] Patient Search
- [ ] Patient History View
- [ ] Consultation Notes Entry
- [ ] Prescription Creation
- [ ] Medicine Search & Selection
- [ ] Lab Test Recommendation
- [ ] Lab Results View
- [ ] Visit-wise Medication History

### Billing Module
- [ ] Billing Dashboard
- [ ] Unbilled Recommendations List
- [ ] Bill Creation Form
- [ ] Bill Verification
- [ ] Payment Collection
- [ ] Bill History/Search

### Pharmacy Module
- [ ] Medicine Inventory Dashboard
- [ ] Add Medicine Form
- [ ] Edit Medicine Form
- [ ] Medicine Search
- [ ] Pending Prescriptions
- [ ] Issue Prescription
- [ ] Issued Prescriptions History
- [ ] Stock Management

### Laboratory Module
- [ ] Lab Dashboard
- [ ] Pending Tests List
- [ ] Test Result Entry Form
- [ ] Completed Tests List
- [ ] Lab Results Search

### Discharge Module
- [ ] Admitted Patients List
- [ ] Discharge Confirmation
- [ ] Discharge Summary Preview
- [ ] Download PDF

### Common Components
- [ ] Search Bar with Autocomplete
- [ ] Data Tables with Sorting/Filtering
- [ ] Pagination
- [ ] Modal Dialogs
- [ ] Toast Notifications
- [ ] Loading Indicators
- [ ] Confirmation Dialogs
- [ ] Date Range Picker
- [ ] Print/Download Buttons

---

## API Endpoint Summary

### Base URL: `http://localhost:8080/api`

| Module | Endpoint | Method | Description |
|--------|----------|--------|-------------|
| **Auth** | `/auth/login` | POST | Basic login |
| **Users** | `/users/login` | POST | Login with role |
| | `/users` | GET | Get all users |
| | `/users` | POST | Create user |
| | `/users/{id}` | PUT | Update user |
| | `/users/{id}` | DELETE | Delete user |
| | `/users/doctors` | GET | Get doctors |
| **Patients** | `/patients/register` | POST | Register patient |
| | `/patients/search-realtime` | GET | Search patients |
| **Visits** | `/visits` | GET | Get all visits |
| | `/visits/search` | GET | Search for visit |
| | `/visits/patient/{uhid}` | GET | Patient visits |
| | `/visits/mark` | POST | Mark visit/admission |
| **Archives** | `/archives` | GET | Search archives |
| **Doctor** | `/doctor/patients/search` | GET | Search patients |
| | `/doctor/visits/today` | GET | Today's visits |
| | `/doctor/patient/history/{uhid}` | GET | Patient history |
| | `/doctor/patient/medications/{uhid}` | GET | Current meds |
| | `/doctor/visit/medications/{visitId}` | GET | Visit meds |
| | `/doctor/visit/notes` | POST | Save notes |
| | `/doctor/visit/notes/{visitId}` | GET | Get notes |
| | `/doctor/medicines/search` | GET | Search medicines |
| | `/doctor/prescription` | POST | Create prescription |
| | `/doctor/recommend` | POST | Add recommendations |
| | `/doctor/recommendations/{uhid}` | GET | Get recommendations |
| | `/doctor/lab-results/{uhid}` | GET | Get lab results |
| **Billing** | `/billing/recommendations/{uhid}` | GET | Get recommendations |
| | `/billing/create` | POST | Create bill |
| | `/billing/{billingId}` | GET | Get bill |
| **Medicines** | `/medicines` | GET | All medicines |
| | `/medicines/search` | GET | Search medicines |
| | `/medicines` | POST | Add medicine |
| | `/medicines/{id}` | PUT | Update medicine |
| | `/medicines/{id}` | DELETE | Delete medicine |
| **Lab** | `/lab/pending` | GET | Pending tests |
| | `/lab/completed` | GET | Completed tests |
| | `/lab/submit-result` | POST | Submit result |
| **Prescriptions** | `/prescriptions/pending` | GET | Pending scripts |
| | `/prescriptions/issued` | GET | Issued scripts |
| | `/prescriptions/issue/{id}` | POST | Issue script |
| | `/prescriptions` | POST | Create script |
| **Discharge** | `/discharge/admitted` | GET | Admitted patients |
| | `/discharge/mark` | POST | Discharge patient |
| | `/discharge/summary/{uhid}/pdf` | GET | Discharge PDF |

---

## Database Schema

### Connection Details (Development)
```yaml
URL: jdbc:postgresql://localhost:5432/hospital_erp
Username: postgres
Password: sidharth
Port: 5432
```

### Tables (Auto-created by JPA)
1. `users`
2. `patients`
3. `visits`
4. `visit_archives`
5. `prescription`
6. `prescription_items`
7. `bills`
8. `bill_items`
9. `medicines`
10. `lab_tests`
11. `doctor_recommendations`

---

## Development Workflow

### 1. Backend Setup
```bash
cd RMCBackend
mvn clean install
mvn spring-boot:run
```

### 2. Frontend Setup (Example: React)
```bash
npx create-react-app rmc-frontend
cd rmc-frontend
npm install axios react-router-dom @tanstack/react-query
npm start
```

### 3. API Testing
Use Postman or similar tools to test endpoints before frontend integration.

### 4. Environment Variables
```env
REACT_APP_API_BASE_URL=http://localhost:8080/api
```

---

## Security Considerations

### Current State
- CSRF disabled (JSON API)
- CORS enabled for all origins (development)
- Base64 password encoding (not encryption)
- All endpoints permit-all

### Production Recommendations
1. Implement JWT authentication
2. Enable CSRF protection
3. Restrict CORS to specific domains
4. Use BCrypt for password hashing
5. Implement role-based method security
6. Add HTTPS
7. Implement rate limiting
8. Add audit logging
9. Input sanitization
10. SQL injection prevention (already handled by JPA)

---

## Performance Considerations

1. **Lazy Loading**: Visits and prescriptions use lazy loading - fetch explicitly
2. **Pagination**: Implement for large lists (patients, visits, bills)
3. **Caching**: Cache frequently accessed data (medicine list, doctors)
4. **Debouncing**: Implement for search inputs
5. **Image Optimization**: If adding patient photos
6. **Bundle Size**: Code splitting for large frontend apps

---

## Future Enhancements

1. **Appointment Scheduling**
2. **IPD Ward Management**
3. **Operation Theater Management**
4. **Inventory Management (beyond pharmacy)**
5. **Pathology Integration**
6. **Radiology Integration**
7. **Insurance Integration**
8. **Mobile App for Patients**
9. **Telemedicine Module**
10. **Analytics Dashboard**
11. **Report Generation (various reports)**
12. **Notification System (SMS/Email)**
13. **Multi-location Support**
14. **Backup & Recovery**

---

## Contact & Support

For questions or issues during frontend development, refer to:
- Backend entity classes for data model details
- Controller classes for API behavior
- Service classes for business logic
- Repository classes for database queries

---

**Document Version:** 1.0  
**Last Updated:** March 27, 2026  
**Backend Version:** 0.0.1-SNAPSHOT
