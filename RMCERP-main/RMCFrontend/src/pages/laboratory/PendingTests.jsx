import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { labService } from '../../services';
import toast from 'react-hot-toast';
import { Modal, Button } from 'react-bootstrap';

const PendingTests = () => {
  const queryClient = useQueryClient();
  const [selectedTest, setSelectedTest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [result, setResult] = useState('');

  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['pendingTests'],
    queryFn: async () => {
      const response = await labService.getPending();
      return response.data;
    },
  });

  const submitResultMutation = useMutation({
    mutationFn: ({ id, result }) => labService.submitResult(id, result),
    onSuccess: () => {
      queryClient.invalidateQueries(['pendingTests']);
      queryClient.invalidateQueries(['completedTests']);
      toast.success('Test result submitted successfully');
      setShowModal(false);
      setResult('');
      setSelectedTest(null);
    },
    onError: () => toast.error('Failed to submit result'),
  });

  const handleSubmitResult = () => {
    if (!result.trim()) {
      toast.error('Please enter test result');
      return;
    }
    submitResultMutation.mutate({
      id: selectedTest.id,
      result,
    });
  };

  const handleOpenModal = (test) => {
    setSelectedTest(test);
    setResult(test.result || '');
    setShowModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-hourglass-split me-2"></i>Pending Lab Tests</h4>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : tests.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-check-circle"></i>
          <h5>All tests completed!</h5>
          <p className="text-muted">No pending lab tests at the moment</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Billing ID</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Test Name</th>
                    <th>Doctor</th>
                    <th>Received Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tests.map((test) => (
                    <tr key={test.id}>
                      <td><strong>{test.billingId}</strong></td>
                      <td>{test.uhid}</td>
                      <td>{test.patientName}</td>
                      <td>{test.testName}</td>
                      <td>{test.doctorName || 'N/A'}</td>
                      <td>{new Date(test.createdAt).toLocaleString()}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleOpenModal(test)}
                        >
                          <i className="bi bi-pencil me-1"></i>
                          Enter Result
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

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Enter Lab Test Result</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTest && (
            <>
              <div className="mb-3">
                <strong>Patient:</strong> {selectedTest.patientName}
              </div>
              <div className="mb-3">
                <strong>UHID:</strong> {selectedTest.uhid}
              </div>
              <div className="mb-3">
                <strong>Test:</strong> {selectedTest.testName}
              </div>
              <div className="mb-3">
                <label className="form-label">Result *</label>
                <textarea
                  className="form-control"
                  rows="6"
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  placeholder="Enter test results, observations, values..."
                  autoFocus
                />
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmitResult}
            disabled={submitResultMutation.isPending || !result.trim()}
          >
            {submitResultMutation.isPending ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Submitting...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Submit Result
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PendingTests;
