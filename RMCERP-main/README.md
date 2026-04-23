<p align="center">
  <img src="rmc_logo.png" alt="RMC Logo" width="500"/>
</p>

# Rajalakshmi Medical College (RMC) Hospital ERP

A modern, full-stack Hospital Management System designed to streamline healthcare operations at **Rajalakshmi Medical College**, including patient registration, doctor consultations, laboratory management, pharmacy inventory, and billing.

## 🚀 Overview

RMC Hospital ERP is a comprehensive solution for managing hospital workflows. It features a robust Spring Boot backend and a responsive React frontend, providing a seamless experience for administrators, doctors, and staff.

---

## 🛠️ Technology Stack

### Backend
- **Framework:** Spring Boot 4.0.0
- **Language:** Java 17
- **Database:** PostgreSQL
- **Security:** Spring Security (Base64 Auth for development)
- **ORM:** Spring Data JPA / Hibernate
- **Build Tool:** Maven
- **Documentation:** [FRONTEND_DEVELOPMENT_GUIDE.md](./RMCBackend/FRONTEND_DEVELOPMENT_GUIDE.md)

### Frontend
- **Library:** React 18
- **Build Tool:** Vite
- **Styling:** Bootstrap 5 & React Bootstrap
- **State Management:** TanStack Query (React Query) & React Context
- **Forms:** Formik
- **Tables:** TanStack Table
- **Routing:** React Router v6

---

## 👥 User Roles & Access

The system implements Role-Based Access Control (RBAC) with 5 distinct roles:

| Role | Responsibilities |
|------|------------------|
| **ADMIN** | Full system access, user management, and configuration. |
| **FRONTDESK** | Patient registration, visit marking (OPD/IPD), and archives. |
| **DOCTOR** | Consultations, electronic prescriptions, and lab recommendations. |
| **BILLING** | Bill generation from recommendations and payment collection. |
| **PHARMACY** | Medicine inventory management and prescription dispensing. |
| **LABORATORY** | Managing pending tests and recording results. |

---

## 📦 Core Modules

### 1. Patient Management
- **UHID Generation:** Automatic generation of Unique Health IDs (`YYYY-MM-DD-####`).
- **Registration:** Comprehensive demographic and clinical data capture.
- **Search:** Real-time search by name, UHID, or phone number.

### 2. Visit & Ward Management
- **OPD/IPD:** Mark outpatient visits or admit patients to wards.
- **Token System:** Automated token generation for OPD flow.
- **Bed Management:** Track bed availability and assignments in wards.

### 3. Doctor Consultation
- **Electronic Prescriptions:** Digital medicine orders with dosage and frequency.
- **Lab Recommendations:** Request diagnostic tests directly from the consultation screen.
- **Clinical Notes:** Secure recording of patient symptoms and diagnosis.

### 4. Billing & Pharmacy
- **Automated Billing:** Pulls data from doctor recommendations for accurate invoicing.
- **Inventory Tracking:** Real-time stock deduction upon dispensing medicines.
- **Stock Alerts:** Monitor medicine levels and manage master inventory.

### 5. Laboratory & Discharge
- **Test Workflow:** Seamless flow from recommendation -> billing -> lab entry -> result.
- **PDF Summaries:** Professional discharge summaries generated using iText7.

---

## ⚙️ Getting Started

### Prerequisites
- **Java 17+**
- **Node.js 16+**
- **PostgreSQL 14+**
- **Maven**

### Backend Setup
1. Create a PostgreSQL database named `hospital_erp`.
2. Update `RMCBackend/src/main/resources/application.properties` (or `application.yml`) with your database credentials.
3. Run the application:
   ```bash
   cd RMCBackend
   mvn spring-boot:run
   ```
   The backend will start at `http://localhost:8080`.

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd RMCFrontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

### Default Credentials
- **Username:** `admin`
- **Password:** `password`

---

## 📂 Project Structure

```text
.
├── RMCBackend/          # Spring Boot Application
│   ├── src/main/java    # Java Source Code
│   └── pom.xml          # Maven Dependencies
├── RMCFrontend/         # React Application
│   ├── src/pages        # Role-based UI Screens
│   ├── src/services     # API Integration Layer
│   └── package.json     # Frontend Dependencies
├── lab_req.md           # Laboratory Test Requirements & Fields
└── rmc_logo.png         # Project Logo
```

## 📄 License
Proprietary - Rajalakshmi Medical College (RMC)
