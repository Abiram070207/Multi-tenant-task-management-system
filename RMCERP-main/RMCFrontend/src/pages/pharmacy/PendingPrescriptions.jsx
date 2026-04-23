import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { prescriptionService } from '../../services';
import { Modal, Button, Badge, Table } from 'react-bootstrap';
import toast from 'react-hot-toast';

const PendingPrescriptions = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedRx, setSelectedRx] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const { data: pending = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['pendingPrescriptions'],
    queryFn: async () => {
      const response = await prescriptionService.getPending();
      return response.data;
    },
    enabled: activeTab === 'pending',
  });

  const { data: issued = [], isLoading: issuedLoading } = useQuery({
    queryKey: ['issuedPrescriptions'],
    queryFn: async () => {
      const response = await prescriptionService.getIssued();
      return response.data;
    },
    enabled: activeTab === 'issued',
  });

  const issueMutation = useMutation({
    mutationFn: prescriptionService.issue,
    onSuccess: () => {
      queryClient.invalidateQueries(['pendingPrescriptions']);
      queryClient.invalidateQueries(['issuedPrescriptions']);
      toast.success('Prescription issued successfully');
      setShowModal(false);
    },
    onError: () => toast.error('Failed to issue prescription'),
  });

  const handleIssue = (id) => {
    if (window.confirm('Mark this prescription as issued/dispensed?')) {
      issueMutation.mutate(id);
    }
  };

  const viewDetails = (rx) => {
    setSelectedRx(rx);
    setShowModal(true);
  };

  const prescriptions = activeTab === 'pending' ? pending : issued;
  const isLoading = activeTab === 'pending' ? pendingLoading : issuedLoading;

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-file-earmark-medical me-2"></i>Pharmacy - Prescriptions</h4>
      </div>

      <ul className="nav nav-pills mb-4 bg-white p-2 rounded shadow-sm">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            <i className="bi bi-clock-history me-2"></i>Pending Orders ({pending.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'issued' ? 'active' : ''}`}
            onClick={() => setActiveTab('issued')}
          >
            <i className="bi bi-check2-circle me-2"></i>Issued / Dispensed ({issued.length})
          </button>
        </li>
      </ul>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-inbox"></i>
          <h5>No {activeTab} prescriptions</h5>
          <p className="text-muted">
            {activeTab === 'pending' 
              ? 'All patient prescriptions have been dispensed' 
              : 'No prescriptions have been recorded yet'}
          </p>
        </div>
      ) : (
        <div className="card shadow-sm border-0">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Patient Info</th>
                    <th>Doctor</th>
                    <th>Items</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptions.map((rx) => (
                    <tr key={rx.id}>
                      <td>{new Date(rx.date).toLocaleDateString()}</td>
                      <td>
                        <div className="fw-bold">{rx.patientName}</div>
                        <small className="text-primary">{rx.uhid}</small>
                      </td>
                      <td>{rx.doctorName}</td>
                      <td>
                        <Badge bg="info" className="bg-opacity-10 text-info border border-info border-opacity-25">
                          {rx.medications?.length || 0} Meds
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={activeTab === 'pending' ? 'warning' : 'success'} text={activeTab === 'pending' ? 'dark' : 'white'}>
                          {activeTab === 'pending' ? 'Pending' : 'Issued'}
                        </Badge>
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-primary px-3"
                          onClick={() => viewDetails(rx)}
                        >
                          <i className="bi bi-eye me-1"></i> View & Issue
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Detail Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        {selectedRx && (
          <>
            <Modal.Header closeButton className="bg-light">
              <Modal.Title>Prescription Details - {selectedRx.patientName}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="row mb-4">
                <div className="col-md-6">
                  <small className="text-muted text-uppercase fw-bold d-block">Patient UHID</small>
                  <span className="fw-bold fs-5 text-primary">{selectedRx.uhid}</span>
                </div>
                <div className="col-md-6 text-md-end">
                  <small className="text-muted text-uppercase fw-bold d-block">Prescribing Doctor</small>
                  <span className="fw-bold fs-5">Dr. {selectedRx.doctorName}</span>
                </div>
              </div>

              <h6 className="fw-bold mb-3 border-bottom pb-2">Medicine List</h6>
              <Table responsive bordered hover>
                <thead className="table-light">
                  <tr>
                    <th>Medicine Name</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th className="text-center bg-primary bg-opacity-10">Qty to Issue</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRx.medications?.map((m, i) => (
                    <tr key={i}>
                      <td className="fw-bold">{m.medicineName || m.name}</td>
                      <td>{m.dosage}</td>
                      <td>{m.frequency}</td>
                      <td>{m.duration}</td>
                      <td className="text-center fw-bold fs-5 text-primary bg-primary bg-opacity-10">
                        {m.quantity || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {activeTab === 'pending' && (
                <div className="alert alert-warning border-0 mt-4">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Please verify the stock availability before issuing the full quantity.
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Close
              </Button>
              {activeTab === 'pending' && (
                <Button 
                  variant="success" 
                  onClick={() => handleIssue(selectedRx.id)}
                  disabled={issueMutation.isPending}
                  className="px-4"
                >
                  {issueMutation.isPending ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className="bi bi-check-circle me-2"></i>
                  )}
                  Issue Medicines
                </Button>
              )}
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default PendingPrescriptions;
