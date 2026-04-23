# RMC Hospital ERP - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Start the Backend

```bash
cd /Users/sidharth/development/RMC/RMCBackend
mvn spring-boot:run
```

Backend will start on: **http://localhost:8080**

### Step 2: Start the Frontend

```bash
cd /Users/sidharth/development/RMC/RMCFrontend
npm run dev
```

Frontend will start on: **http://localhost:3000**

### Step 3: Login

Open your browser to `http://localhost:3000` and login with:

```
Username: admin
Password: password
```

---

## 📋 Quick Navigation by Role

### As ADMIN
1. **User Management** → Create users for different roles
2. Navigate to any module as needed

### As FRONTDESK
1. **Patient Registration** → Register new patient
2. **Patient Search** → Find existing patient
3. **Visit Marking** → Mark OPD visit or Admission
4. **Visit Archives** → View historical visits
5. **Admitted Patients** → Manage admitted patients

### As DOCTOR
1. **Dashboard** → View today's visits
2. **Consultation** → Consult patients, write prescriptions
3. View patient history and lab results

### As BILLING
1. **Billing Dashboard** → View recommendations
2. **Create Bill** → Generate bills and collect payment
3. **Lab Tests** → Manage lab test results

### As PHARMACY
1. **Medicine Inventory** → Manage medicine stock
2. **Prescriptions** → Dispense medicines

---

## 🎯 Common Workflows

### Patient Registration & OPD Visit

1. Go to **Front Desk → Patient Registration**
2. Fill patient details (name, age, gender, phone)
3. Click **Register Patient**
4. UHID is auto-generated (e.g., 2026-03-27-0001)
5. Click **Yes** to mark visit
6. Select visit type (OPD), department, doctor
7. Click **Mark OPD Visit**
8. Token number is generated (e.g., OPD-0001)

### Patient Admission

1. Search patient in **Patient Search**
2. Click **Mark Visit**
3. Select visit type = **Admission**
4. Enter ward and bed number
5. Click **Mark Admission**
6. IP number is generated (e.g., IP-00001)

### Doctor Consultation

1. Go to **Doctor → Dashboard**
2. Select your name from dropdown
3. See today's visits list
4. Click **Consult** for a patient
5. Add prescription medicines
6. Add lab test recommendations if needed
7. Add consultation notes
8. Save all information

### Billing

1. Go to **Billing → Billing Dashboard**
2. Enter patient UHID
3. Click **Search**
4. See unbilled recommendations
5. Click **Create Bill**
6. Review items and total
7. Click **Create Bill & Collect Payment**
8. Billing ID is generated

### Lab Test Entry

1. Go to **Lab → Pending Tests**
2. See list of pending tests
3. Click **Enter Result** for a test
4. Enter test result details
5. Click **Submit Result**
6. Test status changes to COMPLETED

### Medicine Dispensing

1. Go to **Pharmacy → Prescriptions**
2. See pending prescriptions
3. Click **Issue** for a prescription
4. Medicines are dispensed
5. Status changes to ISSUED

---

## 🏥 Complete Patient Journey

```
1. Registration (Front Desk)
   ↓
2. OPD Visit Marking (Front Desk)
   ↓
3. Consultation (Doctor)
   ↓
4. Lab Tests (if needed)
   ↓
5. Billing (Billing)
   ↓
6. Lab Test Entry (Lab Technician)
   ↓
7. Results Review (Doctor)
   ↓
8. Prescription (Doctor)
   ↓
9. Medicine Dispensing (Pharmacy)
   ↓
10. Discharge (if admitted)
```

---

## 💡 Tips & Tricks

### Search Tips
- Use at least 2 characters for search
- Search by UHID, name, or phone
- Search is debounced (waits 300ms)

### Form Tips
- Required fields are marked with *
- Reset button clears all fields
- Forms validate before submission

### Navigation Tips
- Use sidebar for module navigation
- Dashboard shows role-specific quick links
- Breadcrumb shows current location

### Keyboard Shortcuts
- `Tab` - Move to next field
- `Shift+Tab` - Move to previous field
- `Enter` - Submit forms
- `Esc` - Close modals

---

## 🐛 Troubleshooting

### Frontend won't start
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Backend connection error
- Ensure backend is running on port 8080
- Check database connection
- Verify PostgreSQL is running

### Login fails
- Check backend logs
- Verify database has users
- Default: admin / password

### API errors
- Check browser console for errors
- Verify backend is accessible
- Check network tab in DevTools

---

## 📞 Support

For issues or questions:
1. Check browser console for errors
2. Check backend logs
3. Verify database connection
4. Review this guide

---

**Version:** 1.0.0  
**Last Updated:** March 27, 2026
