import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { patientService } from '../../services';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const PatientRegistration = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const registerMutation = useMutation({
    mutationFn: patientService.register,
    onSuccess: (response) => {
      setSaving(false);
      toast.success(`Patient registered successfully! UHID: ${response.data.uhid}`);
      if (window.confirm(`Patient registered with UHID: ${response.data.uhid}\n\nDo you want to mark a visit for this patient?`)) {
        navigate('/frontdesk/visit-marking', { state: { uhid: response.data.uhid } });
      } else {
        formik.resetForm();
      }
    },
    onError: () => {
      setSaving(false);
      toast.error('Failed to register patient');
    },
  });

  const formik = useFormik({
    initialValues: {
      fullName: '',
      gender: '',
      age: '',
      dob: '',
      bloodGroup: '',
      phone: '',
      maritalStatus: '',
      address: '',
      guardian: '',
      aadharCard: '',
      panNumber: '',
      abhaId: '',
      occupation: '',
      income: '',
      complaint: '',
      visitType: 'OPD',
      category: '',
      department: '',
      unitOrDoctor: '',
    },
    onSubmit: (values) => {
      setSaving(true);
      registerMutation.mutate(values);
    },
  });

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not Known'];
  const genders = ['Male', 'Female', 'Other'];
  const maritalStatuses = ['Single', 'Married', 'Divorced', 'Widowed'];
  const visitTypes = ['OPD', 'Admission'];

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-person-plus me-2"></i>Patient Registration</h4>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={formik.handleSubmit}>
            <h6 className="fw-semibold mb-3 text-primary">
              <i className="bi bi-person-badge me-2"></i>Personal Information
            </h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="fullName"
                  value={formik.values.fullName}
                  onChange={formik.handleChange}
                  required
                  placeholder="Enter patient's full name"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Gender *</label>
                <select
                  className="form-select"
                  name="gender"
                  value={formik.values.gender}
                  onChange={formik.handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  {genders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  className="form-control"
                  name="age"
                  value={formik.values.age}
                  onChange={formik.handleChange}
                  placeholder="Age"
                  min="0"
                  max="150"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Date of Birth</label>
                <input
                  type="date"
                  className="form-control"
                  name="dob"
                  value={formik.values.dob}
                  onChange={formik.handleChange}
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Blood Group</label>
                <select
                  className="form-select"
                  name="bloodGroup"
                  value={formik.values.bloodGroup}
                  onChange={formik.handleChange}
                >
                  <option value="">Select Blood Group</option>
                  {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Phone *</label>
                <input
                  type="tel"
                  className="form-control"
                  name="phone"
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  required
                  placeholder="Phone number"
                  pattern="[0-9]{10}"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Marital Status</label>
                <select
                  className="form-select"
                  name="maritalStatus"
                  value={formik.values.maritalStatus}
                  onChange={formik.handleChange}
                >
                  <option value="">Select Status</option>
                  {maritalStatuses.map(ms => <option key={ms} value={ms}>{ms}</option>)}
                </select>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Address</label>
                <textarea
                  className="form-control"
                  name="address"
                  value={formik.values.address}
                  onChange={formik.handleChange}
                  rows="2"
                  placeholder="Enter address"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Guardian Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="guardian"
                  value={formik.values.guardian}
                  onChange={formik.handleChange}
                  placeholder="Guardian/Parent name"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Aadhar Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="aadharCard"
                  value={formik.values.aadharCard}
                  onChange={formik.handleChange}
                  placeholder="Aadhar number"
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-3 mb-3">
                <label className="form-label">PAN Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="panNumber"
                  value={formik.values.panNumber}
                  onChange={formik.handleChange}
                  placeholder="PAN number"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">ABHA ID</label>
                <input
                  type="text"
                  className="form-control"
                  name="abhaId"
                  value={formik.values.abhaId}
                  onChange={formik.handleChange}
                  placeholder="ABHA health ID"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Occupation</label>
                <input
                  type="text"
                  className="form-control"
                  name="occupation"
                  value={formik.values.occupation}
                  onChange={formik.handleChange}
                  placeholder="Occupation"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Income</label>
                <input
                  type="text"
                  className="form-control"
                  name="income"
                  value={formik.values.income}
                  onChange={formik.handleChange}
                  placeholder="Annual income"
                />
              </div>
            </div>

            <h6 className="fw-semibold mb-3 text-primary mt-4">
              <i className="bi bi-clipboard-data me-2"></i>Visit Information
            </h6>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Chief Complaint</label>
                <input
                  type="text"
                  className="form-control"
                  name="complaint"
                  value={formik.values.complaint}
                  onChange={formik.handleChange}
                  placeholder="Main complaint/symptom"
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Visit Type</label>
                <select
                  className="form-select"
                  name="visitType"
                  value={formik.values.visitType}
                  onChange={formik.handleChange}
                >
                  {visitTypes.map(vt => <option key={vt} value={vt}>{vt}</option>)}
                </select>
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-control"
                  name="department"
                  value={formik.values.department}
                  onChange={formik.handleChange}
                  placeholder="Department"
                />
              </div>

              <div className="col-md-2 mb-3">
                <label className="form-label">Unit/Doctor</label>
                <input
                  type="text"
                  className="form-control"
                  name="unitOrDoctor"
                  value={formik.values.unitOrDoctor}
                  onChange={formik.handleChange}
                  placeholder="Doctor name"
                />
              </div>
            </div>

            <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => formik.resetForm()}
              >
                <i className="bi bi-x-circle me-2"></i>Reset
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || formik.isSubmitting}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Registering...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Register Patient
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PatientRegistration;
