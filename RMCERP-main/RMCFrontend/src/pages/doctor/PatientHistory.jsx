import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { doctorService } from '../../services';

const PatientHistory = () => {
  const { uhid } = useParams();

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['patientHistory', uhid],
    queryFn: async () => {
      const response = await doctorService.getPatientHistory(uhid);
      return response.data;
    },
  });

  const { data: medications = [] } = useQuery({
    queryKey: ['patientMedications', uhid],
    queryFn: async () => {
      const response = await doctorService.getPatientMedications(uhid);
      return response.data;
    },
  });

  const { data: labResults = [] } = useQuery({
    queryKey: ['labResults', uhid],
    queryFn: async () => {
      const response = await doctorService.getLabResults(uhid);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-clock-history me-2"></i>Patient History</h4>
      </div>

      <div className="mb-4">
        <h5>UHID: {uhid}</h5>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <i className="bi bi-clock-history me-2"></i>Visit History
            </div>
            <div className="card-body">
              {history.length > 0 ? (
                <div className="timeline">
                  {history.map((visit) => (
                    <div key={visit.id} className="timeline-item mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between">
                        <strong>{new Date(visit.date).toLocaleDateString()}</strong>
                        <span className="badge bg-primary">{visit.visitType}</span>
                      </div>
                      <div className="text-muted small">Dr. {visit.doctor}</div>
                      {visit.complaint && (
                        <div className="mt-2">
                          <strong>Complaint:</strong> {visit.complaint}
                        </div>
                      )}
                      {visit.notes && (
                        <div className="mt-2 p-2 bg-light rounded">
                          <small>{visit.notes}</small>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted">No visit history found</div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <i className="bi bi-capsule me-2"></i>Current Medications
            </div>
            <div className="card-body">
              {medications.length > 0 ? (
                <ul className="list-group">
                  {medications.map((med, idx) => (
                    <li key={idx} className="list-group-item">
                      <strong>{med.name}</strong>
                      <div className="small text-muted">
                        {med.dosage} - {med.frequency} - {med.duration}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-muted">No current medications</div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <i className="bi bi-clipboard-data me-2"></i>Lab Results
            </div>
            <div className="card-body">
              {labResults.length > 0 ? (
                <ul className="list-group">
                  {labResults.map((test, idx) => (
                    <li key={idx} className="list-group-item">
                      <div className="d-flex justify-content-between">
                        <strong>{test.testName}</strong>
                        <span className={`badge bg-${test.status === 'COMPLETED' ? 'success' : 'warning'}`}>
                          {test.status}
                        </span>
                      </div>
                      <div className="small text-muted">
                        {new Date(test.createdAt).toLocaleDateString()}
                      </div>
                      {test.result && (
                        <div className="mt-2 p-2 bg-light rounded">
                          <small>{test.result}</small>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-muted">No lab results found</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientHistory;
