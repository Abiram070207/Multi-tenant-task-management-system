import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { visitService, patientService, userService, wardService } from '../../services';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';

const VisitMarking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const uhidFromState = location.state?.uhid;
  const patientFromState = location.state?.patient;

  useEffect(() => {
    if (patientFromState) {
      setPatient(patientFromState);
      setSearchQuery('');
    } else if (uhidFromState) {
      setSearchQuery(uhidFromState);
    }
  }, [uhidFromState, patientFromState]);

  const { data: searchResults = [] } = useQuery({
    queryKey: ['patientSearch', searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return [];
      const response = await patientService.searchRealtime(searchQuery);
      return response.data;
    },
    enabled: searchQuery.length >= 2 && !patient,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => {
      const response = await userService.getDoctors();
      return response.data;
    },
  });

  const { data: wards = [] } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const response = await wardService.getAll();
      return response.data;
    },
  });

  // Display doctor names for debugging
  console.log('Available doctors:', doctors);

  const markVisitMutation = useMutation({
    mutationFn: visitService.mark,
    onSuccess: (response) => {
      if (response.data.visitType?.toLowerCase() === 'admission') {
        toast.success(`Admission marked successfully! IP No: ${response.data.ipNo}`);
      } else {
        toast.success(`Visit marked successfully! Token: ${response.data.token}`);
      }
      setPatient(null);
      setSearchQuery('');
      formik.resetForm();
    },
    onError: () => {
      toast.error('Failed to mark visit');
    },
  });

  const formik = useFormik({
    initialValues: {
      uhid: '',
      visitType: 'OPD',
      department: '',
      doctor: '',
      roomNumber: '',
      block: '',
      complaint: '',
      ward: '',
      wardId: '',
      bedNumber: '',
      bedId: '',
    },
    onSubmit: (values) => {
      if (!patient) {
        toast.error('Please select a patient');
        return;
      }
      markVisitMutation.mutate({
        ...values,
        uhid: patient.uhid,
      });
    },
  });

  const handleSelectPatient = (p) => {
    setPatient(p);
    setSearchQuery('');
    formik.setFieldValue('uhid', p.uhid);
  };

  const handleSelectDoctor = (doctorName) => {
    const selectedDoctor = doctors.find(d => d.name === doctorName);
    if (selectedDoctor) {
      formik.setFieldValue('doctor', selectedDoctor.name);
      formik.setFieldValue('department', selectedDoctor.department || formik.values.department);
      formik.setFieldValue('roomNumber', selectedDoctor.roomNumber || '');
      formik.setFieldValue('block', selectedDoctor.block || '');
      toast.success(`Selected ${selectedDoctor.name}`);
    } else {
      formik.setFieldValue('doctor', '');
      formik.setFieldValue('roomNumber', '');
      formik.setFieldValue('block', '');
    }
  };

  const { data: availableBeds = [] } = useQuery({
    queryKey: ['availableBeds', formik.values.wardId],
    queryFn: async () => {
      if (!formik.values.wardId) return [];
      const response = await wardService.getAvailableBeds(formik.values.wardId);
      return response.data;
    },
    enabled: !!formik.values.wardId,
  });

  // Effect to handle ward change
  useEffect(() => {
    if (formik.values.wardId) {
      const selectedWard = wards.find(w => String(w.id) === String(formik.values.wardId));
      if (selectedWard && formik.values.ward !== selectedWard.name) {
        formik.setFieldValue('ward', selectedWard.name);
      }
    } else {
      if (formik.values.ward !== '') formik.setFieldValue('ward', '');
      if (formik.values.bedNumber !== '') formik.setFieldValue('bedNumber', '');
      if (formik.values.bedId !== '') formik.setFieldValue('bedId', '');
    }
  }, [formik.values.wardId, wards, formik.values.ward, formik.values.bedNumber, formik.values.bedId]);

  // Effect to handle bed change
  useEffect(() => {
    if (formik.values.bedId) {
      const selectedBed = availableBeds.find(b => String(b.id) === String(formik.values.bedId));
      if (selectedBed && formik.values.bedNumber !== selectedBed.bedNumber) {
        formik.setFieldValue('bedNumber', selectedBed.bedNumber);
      }
    }
  }, [formik.values.bedId, availableBeds, formik.values.bedNumber]);

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-calendar-check me-2"></i>Visit Marking</h4>
      </div>

      {!patient ? (
        <div className="card mb-4">
          <div className="card-header">
            <i className="bi bi-search me-2"></i>Select Patient
          </div>
          <div className="card-body">
            <div className="search-box" style={{ maxWidth: '500px' }}>
              <i className="bi bi-search"></i>
              <input
                type="text"
                className="form-control"
                placeholder="Search by UHID, Name, or Phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>

            {searchResults.length > 0 && (
              <div className="mt-3">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <tbody>
                      {searchResults.map((p) => (
                        <tr
                          key={p.uhid}
                          onClick={() => handleSelectPatient(p)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td><strong>{p.uhid}</strong></td>
                          <td>{p.fullName}</td>
                          <td>{p.age ? `${p.age} yrs` : 'N/A'} / {p.gender || 'N/A'}</td>
                          <td>{p.phone || 'N/A'}</td>
                          <td>
                            <span className={`badge bg-${
                              p.admissionStatus === 'ADMITTED' ? 'warning' : 'success'
                            }`}>
                              {p.admissionStatus || 'OP'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <span><i className="bi bi-person-badge me-2"></i>Patient Details</span>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                setPatient(null);
                formik.resetForm();
              }}
            >
              <i className="bi bi-arrow-left me-1"></i>Change Patient
            </button>
          </div>
          <div className="card-body">
            <div className="row mb-4">
              <div className="col-md-3">
                <strong>UHID:</strong> {patient.uhid}
              </div>
              <div className="col-md-3">
                <strong>Name:</strong> {patient.fullName}
              </div>
              <div className="col-md-3">
                <strong>Age/Sex:</strong> {patient.age ? `${patient.age} yrs` : 'N/A'} / {patient.gender || 'N/A'}
              </div>
              <div className="col-md-3">
                <strong>Phone:</strong> {patient.phone || 'N/A'}
              </div>
            </div>

            <form onSubmit={formik.handleSubmit}>
              {/* Selected Doctor Display */}
              {formik.values.doctor && (
                <div className="alert alert-success d-flex align-items-center mb-3 py-2" role="alert">
                  <i className="bi bi-check-circle-fill fs-5 me-3"></i>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between">
                      <strong>Doctor: Dr. {formik.values.doctor}</strong>
                      <span className="badge bg-success bg-opacity-75">{formik.values.department}</span>
                    </div>
                    <div className="small mt-1">
                      <span className="me-3">Room: <strong>{formik.values.roomNumber || 'N/A'}</strong></span>
                      <span>Block: <strong>{formik.values.block || 'N/A'}</strong></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success ms-3"
                    onClick={() => {
                      formik.setFieldValue('doctor', '');
                      formik.setFieldValue('roomNumber', '');
                      formik.setFieldValue('block', '');
                    }}
                  >
                    <i className="bi bi-x-circle me-1"></i>Clear
                  </button>
                </div>
              )}

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Visit Type *</label>
                  <select
                    className="form-select"
                    name="visitType"
                    value={formik.values.visitType}
                    onChange={formik.handleChange}
                    required
                  >
                    <option value="OPD">OPD</option>
                    <option value="Admission">Admission</option>
                  </select>
                </div>

                <div className="col-md-4 mb-3">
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

                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    <i className="bi bi-person-badge me-1"></i>Doctor 
                    <span className="text-muted small ms-1">({doctors.length} available)</span>
                  </label>
                  <select
                    className="form-select"
                    name="doctor"
                    value={formik.values.doctor}
                    onChange={(e) => handleSelectDoctor(e.target.value)}
                  >
                    <option value="">-- Select Doctor --</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.name}>
                        Dr. {d.name}
                      </option>
                    ))}
                  </select>
                  {doctors.length === 0 && (
                    <div className="form-text text-warning">
                      <i className="bi bi-exclamation-triangle me-1"></i>
                      No doctors found. Please contact admin to create doctor accounts.
                    </div>
                  )}
                  {doctors.length > 0 && (
                    <div className="form-text">
                      <i className="bi bi-info-circle me-1"></i>
                      Available: {doctors.map(d => d.name).join(', ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Chief Complaint</label>
                  <input
                    type="text"
                    className="form-control"
                    name="complaint"
                    value={formik.values.complaint}
                    onChange={formik.handleChange}
                    placeholder="Chief complaint"
                  />
                </div>

                {formik.values.visitType === 'Admission' && (
                  <>
                    <div className="col-md-3 mb-3">
                      <label className="form-label">Ward *</label>
                      <select
                        className="form-select"
                        name="wardId"
                        value={formik.values.wardId}
                        onChange={formik.handleChange}
                        required={formik.values.visitType === 'Admission'}
                      >
                        <option value="">-- Select Ward --</option>
                        {wards.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name} ({w.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">Bed Number *</label>
                      <select
                        className="form-select"
                        name="bedId"
                        value={formik.values.bedId}
                        onChange={formik.handleChange}
                        required={formik.values.visitType === 'Admission'}
                        disabled={!formik.values.wardId}
                      >
                        <option value="">-- Select Bed --</option>
                        {availableBeds.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.bedNumber}
                          </option>
                        ))}
                      </select>
                      {formik.values.wardId && availableBeds.length === 0 && (
                        <div className="form-text text-danger">No beds available in this ward</div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setPatient(null);
                    formik.resetForm();
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={markVisitMutation.isPending}
                >
                  {markVisitMutation.isPending ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      {formik.values.visitType === 'Admission' ? 'Mark Admission' : 'Mark OPD Visit'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Available Doctors List */}
      <div className="card mt-4">
        <div className="card-header">
          <i className="bi bi-people me-2"></i>Available Doctors ({doctors.length})
        </div>
        <div className="card-body">
          {doctors.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-person-x"></i>
              <h5>No doctors available</h5>
              <p className="text-muted">Contact admin to create doctor user accounts</p>
            </div>
          ) : (
            <div className="row">
              {doctors.map((doctor) => {
                const isSelected = formik.values.doctor === doctor.name;
                return (
                  <div className="col-md-4 col-lg-3 mb-3" key={doctor.id}>
                    <div className={`card h-100 border-0 shadow-sm ${isSelected ? 'border-success bg-success bg-opacity-10' : ''}`}>
                      <div className="card-body">
                        <div className="d-flex align-items-center">
                          <div className={`rounded-circle d-flex align-items-center justify-content-center me-3 ${isSelected ? 'bg-success' : 'bg-primary'}`} 
                               style={{ width: '48px', height: '48px', minWidth: '48px' }}>
                            {isSelected ? (
                              <i className="bi bi-check-lg fs-3 text-white"></i>
                            ) : (
                              <i className="bi bi-person-fill fs-4 text-white"></i>
                            )}
                          </div>
                          <div>
                            <h6 className="mb-1 fw-semibold">Dr. {doctor.name}</h6>
                            <small className="text-muted">
                              <i className="bi bi-person-badge me-1"></i>{doctor.username}
                            </small>
                          </div>
                        </div>
                        {isSelected ? (
                          <div className="alert alert-success py-2 mb-0 mt-2 small">
                            <i className="bi bi-check-circle-fill me-1"></i>
                            Selected
                          </div>
                        ) : (
                          <button
                            className="btn btn-sm btn-outline-primary w-100 mt-2"
                            onClick={() => handleSelectDoctor(doctor.name)}
                          >
                            <i className="bi bi-check-circle me-1"></i>Select
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisitMarking;
