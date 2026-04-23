# RMC Hospital ERP - API Mapping

Complete mapping of frontend components to backend API endpoints.

---

## Authentication

### Login
- **Endpoint:** `POST /api/users/login`
- **Service:** `authService.login()`
- **Used in:** `Login.jsx`
- **Request:**
  ```json
  { "username": "admin", "password": "password" }
  ```
- **Response:**
  ```json
  { "role": "ADMIN", "name": "Administrator" }
  ```

---

## User Management

### Get All Users
- **Endpoint:** `GET /api/users`
- **Service:** `userService.getAll()`
- **Used in:** `UserManagement.jsx`

### Create User
- **Endpoint:** `POST /api/users`
- **Service:** `userService.create(user)`
- **Used in:** `UserManagement.jsx`

### Update User
- **Endpoint:** `PUT /api/users/{id}`
- **Service:** `userService.update(id, user)`
- **Used in:** `UserManagement.jsx`

### Delete User
- **Endpoint:** `DELETE /api/users/{id}`
- **Service:** `userService.delete(id)`
- **Used in:** `UserManagement.jsx`

### Get Doctors
- **Endpoint:** `GET /api/users/doctors`
- **Service:** `userService.getDoctors()`
- **Used in:** `DoctorDashboard.jsx`, `VisitMarking.jsx`

---

## Patient Management

### Register Patient
- **Endpoint:** `POST /api/patients/register`
- **Service:** `patientService.register(patient)`
- **Used in:** `PatientRegistration.jsx`
- **Request:**
  ```json
  {
    "fullName": "John Doe",
    "gender": "Male",
    "age": 35,
    "phone": "1234567890",
    ...
  }
  ```
- **Response:**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "fullName": "John Doe",
    "message": "Patient registered successfully!"
  }
  ```

### Search Patients (Real-time)
- **Endpoint:** `GET /api/patients/search-realtime?q={query}`
- **Service:** `patientService.searchRealtime(query)`
- **Used in:** `PatientSearch.jsx`, `VisitMarking.jsx`, `Consultation.jsx`
- **Response:**
  ```json
  [
    {
      "uhid": "2026-03-27-0001",
      "fullName": "John Doe",
      "age": 35,
      "gender": "Male",
      "phone": "1234567890",
      "admissionStatus": "OP"
    }
  ]
  ```

### Search Patients (Basic)
- **Endpoint:** `GET /api/visits/search?query={query}`
- **Service:** `patientService.search(query)`
- **Used in:** `VisitMarking.jsx`

---

## Visit Management

### Get All Visits
- **Endpoint:** `GET /api/visits`
- **Service:** `visitService.getAll()`
- **Used in:** `VisitArchives.jsx`

### Get Patient Visits
- **Endpoint:** `GET /api/visits/patient/{uhid}`
- **Service:** `visitService.getByPatient(uhid)`
- **Used in:** `PatientHistory.jsx`

### Mark Visit/Admission
- **Endpoint:** `POST /api/visits/mark`
- **Service:** `visitService.mark(data)`
- **Used in:** `VisitMarking.jsx`
- **Request (OPD):**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "visitType": "OPD",
    "department": "General",
    "doctor": "Dr. John",
    "complaint": "Fever"
  }
  ```
- **Response (OPD):**
  ```json
  {
    "status": "success",
    "token": "OPD-0001"
  }
  ```
- **Request (Admission):**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "visitType": "Admission",
    "department": "ICU",
    "doctor": "Dr. John",
    "complaint": "Severe chest pain",
    "ward": "ICU-1",
    "bedNumber": "ICU-Bed-1"
  }
  ```
- **Response (Admission):**
  ```json
  {
    "status": "success",
    "ipNo": "IP-00001"
  }
  ```

### Get Today's Visits (Doctor)
- **Endpoint:** `GET /api/doctor/visits/today?doctorName={name}`
- **Service:** `doctorService.getTodayVisits(doctorName)`
- **Used in:** `DoctorDashboard.jsx`

---

## Visit Archives

### Search Archives
- **Endpoint:** `GET /api/archives?startDate={date}&endDate={date}&type={type}&q={query}`
- **Service:** `archiveService.search(params)`
- **Used in:** `VisitArchives.jsx`
- **Response:**
  ```json
  [
    {
      "id": 1,
      "uhid": "2026-03-27-0001",
      "patientFullName": "John Doe",
      "patientAge": 35,
      "patientGender": "Male",
      "visitType": "OPD",
      "department": "General",
      "doctor": "Dr. John",
      "visitDateTime": "2026-03-27T10:30:00",
      "tokenOrIp": "OPD-0001"
    }
  ]
  ```

---

## Doctor Consultation

### Get Patient History
- **Endpoint:** `GET /api/doctor/patient/history/{uhid}`
- **Service:** `doctorService.getPatientHistory(uhid)`
- **Used in:** `Consultation.jsx`, `PatientHistory.jsx`

### Get Patient Medications
- **Endpoint:** `GET /api/doctor/patient/medications/{uhid}`
- **Service:** `doctorService.getPatientMedications(uhid)`
- **Used in:** `Consultation.jsx`, `PatientHistory.jsx`

### Get Visit Medications
- **Endpoint:** `GET /api/doctor/visit/medications/{visitId}`
- **Service:** `doctorService.getVisitMedications(visitId)`
- **Used in:** `Consultation.jsx`

### Save Consultation Notes
- **Endpoint:** `POST /api/doctor/visit/notes`
- **Service:** `doctorService.saveNotes(visitId, notes)`
- **Used in:** `Consultation.jsx`
- **Request:**
  ```json
  {
    "visitId": 1,
    "notes": "Patient diagnosed with viral fever..."
  }
  ```

### Get Consultation Notes
- **Endpoint:** `GET /api/doctor/visit/notes/{visitId}`
- **Service:** `doctorService.getNotes(visitId)`
- **Used in:** `Consultation.jsx`

### Search Medicines
- **Endpoint:** `GET /api/doctor/medicines/search?query={query}`
- **Service:** `doctorService.searchMedicines(query)`
- **Used in:** `Consultation.jsx`

### Create Prescription
- **Endpoint:** `POST /api/doctor/prescription`
- **Service:** `doctorService.createPrescription(prescription)`
- **Used in:** `Consultation.jsx`, `PrescriptionController.java`
- **Request:**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "patientName": "John Doe",
    "doctorName": "Dr. John",
    "medications": [
      {
        "name": "Paracetamol",
        "dosage": "500mg",
        "frequency": "1-0-1",
        "duration": "5 days",
        "food": "After Food"
      }
    ]
  }
  ```

### Add Lab Recommendations
- **Endpoint:** `POST /api/doctor/recommend`
- **Service:** `doctorService.addRecommendation(data)`
- **Used in:** `Consultation.jsx`
- **Request:**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "doctorName": "Dr. John",
    "tests": [
      { "name": "CBC", "price": 500 },
      { "name": "X-Ray Chest", "price": 800 }
    ]
  }
  ```

### Get Recommendations
- **Endpoint:** `GET /api/doctor/recommendations/{uhid}`
- **Service:** `doctorService.getRecommendations(uhid)`
- **Used in:** `Consultation.jsx`

### Get Lab Results
- **Endpoint:** `GET /api/doctor/lab-results/{uhid}`
- **Service:** `doctorService.getLabResults(uhid)`
- **Used in:** `Consultation.jsx`, `PatientHistory.jsx`

---

## Billing

### Get Recommendations (for Billing)
- **Endpoint:** `GET /api/billing/recommendations/{uhid}`
- **Service:** `billingService.getRecommendations(uhid)`
- **Used in:** `BillingDashboard.jsx`

### Create Bill
- **Endpoint:** `POST /api/billing/create`
- **Service:** `billingService.createBill(bill)`
- **Used in:** `CreateBill.jsx`
- **Request:**
  ```json
  {
    "uhid": "2026-03-27-0001",
    "patientName": "John Doe",
    "totalAmount": 1500.00,
    "items": [
      {
        "testName": "CBC",
        "price": 500.00,
        "quantity": 1
      }
    ],
    "itemIds": [1, 2, 3]
  }
  ```
- **Response:**
  ```json
  {
    "id": 1,
    "billingId": "BILL-27123-4567",
    "uhid": "2026-03-27-0001",
    "patientName": "John Doe",
    "totalAmount": 1500.00,
    "status": "PAID"
  }
  ```

### Get Bill
- **Endpoint:** `GET /api/billing/{billingId}`
- **Service:** `billingService.getBill(billingId)`
- **Used in:** Bill verification

---

## Medicine Inventory

### Get All Medicines
- **Endpoint:** `GET /api/medicines`
- **Service:** `medicineService.getAll()`
- **Used in:** `MedicineInventory.jsx`

### Search Medicines
- **Endpoint:** `GET /api/medicines/search?q={query}`
- **Service:** `medicineService.search(query)`
- **Used in:** `MedicineInventory.jsx`, `Consultation.jsx`

### Add Medicine
- **Endpoint:** `POST /api/medicines`
- **Service:** `medicineService.add(medicine)`
- **Used in:** `MedicineInventory.jsx`
- **Request:**
  ```json
  {
    "name": "Paracetamol",
    "type": "Tablet",
    "stockQuantity": 100,
    "price": 10.50
  }
  ```

### Update Medicine
- **Endpoint:** `PUT /api/medicines/{id}`
- **Service:** `medicineService.update(id, medicine)`
- **Used in:** `MedicineInventory.jsx`

### Delete Medicine
- **Endpoint:** `DELETE /api/medicines/{id}`
- **Service:** `medicineService.delete(id)`
- **Used in:** `MedicineInventory.jsx`

---

## Prescriptions (Pharmacy)

### Get Pending Prescriptions
- **Endpoint:** `GET /api/prescriptions/pending`
- **Service:** `prescriptionService.getPending()`
- **Used in:** `PendingPrescriptions.jsx`

### Get Issued Prescriptions
- **Endpoint:** `GET /api/prescriptions/issued`
- **Service:** `prescriptionService.getIssued()`
- **Used in:** `PendingPrescriptions.jsx`

### Issue Prescription
- **Endpoint:** `POST /api/prescriptions/issue/{id}`
- **Service:** `prescriptionService.issue(id)`
- **Used in:** `PendingPrescriptions.jsx`

### Create Prescription
- **Endpoint:** `POST /api/prescriptions`
- **Service:** `prescriptionService.create(prescription)`
- **Used in:** Backend internal

---

## Laboratory

### Get Pending Tests
- **Endpoint:** `GET /api/lab/pending`
- **Service:** `labService.getPending()`
- **Used in:** `LabDashboard.jsx`, `PendingTests.jsx`
- **Response:**
  ```json
  [
    {
      "id": 1,
      "uhid": "2026-03-27-0001",
      "patientName": "John Doe",
      "testName": "CBC",
      "billingId": "BILL-27123-4567",
      "doctorName": "Dr. John",
      "status": "PENDING",
      "createdAt": "2026-03-27T11:00:00"
    }
  ]
  ```

### Get Completed Tests
- **Endpoint:** `GET /api/lab/completed`
- **Service:** `labService.getCompleted()`
- **Used in:** `LabDashboard.jsx`, `CompletedTests.jsx`

### Submit Lab Result
- **Endpoint:** `POST /api/lab/submit-result`
- **Service:** `labService.submitResult(id, result)`
- **Used in:** `PendingTests.jsx`
- **Request:**
  ```json
  {
    "id": 1,
    "result": "Hb: 14.5 g/dL, WBC: 7000/mm³..."
  }
  ```
- **Response:**
  ```json
  {
    "message": "Result submitted successfully"
  }
  ```

---

## Discharge

### Get Admitted Patients
- **Endpoint:** `GET /api/discharge/admitted?query={query}`
- **Service:** `dischargeService.getAdmitted(query)`
- **Used in:** `AdmittedPatients.jsx`, `DischargeSummary.jsx`
- **Response:**
  ```json
  [
    {
      "uhid": "2026-03-27-0001",
      "fullName": "John Doe",
      "ipNo": "IP-00001",
      "ward": "ICU-1",
      "bedNumber": "ICU-Bed-1",
      "admissionDate": "2026-03-27T10:00:00",
      "billPaid": true
    }
  ]
  ```

### Mark Patient Discharged
- **Endpoint:** `POST /api/discharge/mark`
- **Service:** `dischargeService.markDischarged(uhid)`
- **Used in:** `AdmittedPatients.jsx`
- **Request:**
  ```json
  {
    "uhid": "2026-03-27-0001"
  }
  ```
- **Response:**
  ```
  Patient discharged successfully
  ```

### Generate Discharge Summary PDF
- **Endpoint:** `GET /api/discharge/summary/{uhid}/pdf`
- **Service:** `dischargeService.generateSummary(uhid)`
- **Used in:** `AdmittedPatients.jsx`, `DischargeSummary.jsx`
- **Response:** PDF file (blob)

---

## Entity Relationships

```
User (1) ── (N) Visit (via doctor name)
Patient (1) ── (N) Visit
Visit (1) ── (1) Prescription (via visitId)
Prescription (1) ── (N) PrescriptionItem
DoctorRecommendation (N) ── (1) Bill (via itemIds)
Bill (1) ── (N) BillItem
LabTest (N) ── (1) Bill (via billingId)
Medicine (1) ── (N) PrescriptionItem (via name)
Visit (1) ── (1) VisitArchive (snapshot)
```

---

## Data Flow Examples

### Complete OPD Patient Flow

```
1. POST /api/patients/register
   → Returns: UHID

2. POST /api/visits/mark
   → Returns: Token (OPD-0001)

3. GET /api/doctor/visits/today?doctorName=Dr. John
   → Returns: Patient list

4. POST /api/doctor/prescription
   → Creates: Prescription + DoctorRecommendations

5. GET /api/billing/recommendations/{uhid}
   → Returns: Unbilled items

6. POST /api/billing/create
   → Creates: Bill, LabTest entries
   → Returns: Billing ID

7. GET /api/lab/pending
   → Returns: Pending tests

8. POST /api/lab/submit-result
   → Updates: Lab test status

9. GET /api/prescriptions/pending
   → Returns: Pending prescriptions

10. POST /api/prescriptions/issue/{id}
    → Updates: Prescription status
```

---

## Error Handling

All API calls follow this pattern:

```javascript
try {
  const response = await api.post('/endpoint', data);
  return response.data;
} catch (error) {
  const message = error.response?.data?.message || error.message;
  toast.error(message);
  throw error;
}
```

Common error responses:
- **400 Bad Request** - Invalid input data
- **401 Unauthorized** - Invalid credentials
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server error

---

## Rate Limiting

Currently no rate limiting is implemented. For production:
- Implement request throttling
- Add retry logic with exponential backoff
- Cache frequently accessed data

---

## Security Notes

1. **Authentication:** Base64 encoded passwords (development)
2. **CORS:** Enabled for all origins (development)
3. **CSRF:** Disabled for JSON API
4. **Production:** Implement JWT, enable CSRF, restrict CORS

---

**Document Version:** 1.0  
**Last Updated:** March 27, 2026  
**Backend Version:** 0.0.1-SNAPSHOT  
**Frontend Version:** 1.0.0
