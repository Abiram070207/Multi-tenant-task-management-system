import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { dischargeService } from '../../services';
import toast from 'react-hot-toast';

const AdmittedPatients = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: patients = [], isLoading, refetch } = useQuery({
    queryKey: ['admitted', searchQuery],
    queryFn: async () => {
      const response = await dischargeService.getAdmitted(searchQuery);
      return response.data;
    },
  });

  const dischargeMutation = useMutation({
    mutationFn: dischargeService.markDischarged,
    onSuccess: () => {
      toast.success('Patient discharged successfully');
      refetch();
    },
    onError: () => {
      toast.error('Failed to discharge patient');
    },
  });

  const handleDischarge = (uhid) => {
    if (window.confirm('Are you sure you want to discharge this patient?')) {
      dischargeMutation.mutate(uhid);
    }
  };

  const handleDownloadSummary = async (uhid) => {
    try {
      const response = await dischargeService.generateSummary(uhid);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Discharge_Summary_${uhid}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Discharge summary downloaded');
    } catch (error) {
      toast.error('Failed to generate discharge summary');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-hospital me-2"></i>Admitted Patients</h4>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <div className="search-box" style={{ maxWidth: '500px' }}>
            <i className="bi bi-search"></i>
            <input
              type="text"
              className="form-control"
              placeholder="Search by UHID, Name, IP Number, or Phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <i className="bi bi-list-check me-2"></i>
            Admitted Patients List {patients.length > 0 && `(${patients.length})`}
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>IP Number</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age/Sex</th>
                    <th>Phone</th>
                    <th>Ward</th>
                    <th>Bed</th>
                    <th>Admission Date</th>
                    <th>Bill Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient.uhid}>
                      <td>
                        <strong className="text-primary">{patient.ipNo}</strong>
                      </td>
                      <td>{patient.uhid}</td>
                      <td>{patient.fullName}</td>
                      <td>
                        {patient.age ? `${patient.age} yrs` : 'N/A'} / {patient.gender || 'N/A'}
                      </td>
                      <td>{patient.phone || 'N/A'}</td>
                      <td>{patient.ward || 'N/A'}</td>
                      <td>
                        <span className="badge bg-info">{patient.bedNumber || 'N/A'}</span>
                      </td>
                      <td>
                        {patient.admissionDate 
                          ? new Date(patient.admissionDate).toLocaleDateString('en-GB')
                          : 'N/A'}
                      </td>
                      <td>
                        <span className={`badge bg-${patient.billPaid ? 'success' : 'warning'}`}>
                          {patient.billPaid ? 'Paid' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDischarge(patient.uhid)}
                            title="Discharge"
                          >
                            <i className="bi bi-box-arrow-right"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleDownloadSummary(patient.uhid)}
                            title="Download Summary"
                          >
                            <i className="bi bi-file-earmark-pdf"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!isLoading && patients.length === 0 && (
        <div className="empty-state">
          <i className="bi bi-hospital"></i>
          <h5>No admitted patients found</h5>
          <p className="text-muted">
            {searchQuery ? 'Try adjusting your search criteria' : 'There are no patients currently admitted'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdmittedPatients;
