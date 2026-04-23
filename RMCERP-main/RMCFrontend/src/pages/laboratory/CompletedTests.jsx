import { useQuery } from '@tanstack/react-query';
import { labService } from '../../services';

const CompletedTests = () => {
  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['completedTests'],
    queryFn: async () => {
      const response = await labService.getCompleted();
      return response.data;
    },
  });

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-check-circle me-2"></i>Completed Lab Tests</h4>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : tests.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-inbox"></i>
          <h5>No completed tests</h5>
          <p className="text-muted">No lab tests have been completed yet</p>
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
                    <th>Completed Date</th>
                    <th>Result</th>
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
                      <td>{new Date(test.completedAt).toLocaleString()}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          data-bs-toggle="modal"
                          data-bs-target="#resultModal"
                          onClick={() => {
                            // Show result in modal
                            alert(test.result || 'No result details');
                          }}
                        >
                          <i className="bi bi-eye"></i> View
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
    </div>
  );
};

export default CompletedTests;
