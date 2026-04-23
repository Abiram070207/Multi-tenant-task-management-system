import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { doctorService, userService } from '../../services';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Badge, Nav, Tab, Table, Button, Card } from 'react-bootstrap';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const selectedDoctor = user?.name || '';
  const [activeTab, setActiveTab] = useState('today');

  useEffect(() => {
    console.log('DoctorDashboard mounted. Logged in as:', selectedDoctor);
  }, [selectedDoctor]);

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => {
      const response = await userService.getDoctors();
      return response.data;
    },
  });

  const { data: visits = [], isLoading: visitsLoading, refetch: refetchVisits } = useQuery({
    queryKey: ['todayVisits', selectedDoctor],
    queryFn: async () => {
      if (!selectedDoctor) return [];
      const response = await doctorService.getTodayVisits(selectedDoctor);
      return response.data;
    },
    enabled: !!selectedDoctor,
  });

  const { data: admitted = [], isLoading: admittedLoading, refetch: refetchAdmitted } = useQuery({
    queryKey: ['admittedPatients'],
    queryFn: async () => {
      const response = await doctorService.getAdmittedPatients();
      return response.data;
    },
  });

  const handleConsult = (patient, isAdmitted = false) => {
    navigate('/doctor/consultation', { 
      state: { 
        patient: isAdmitted ? { uhid: patient.uhid, fullName: patient.fullName, age: patient.age, gender: patient.gender, isAdmitted: true } : patient, 
        autoSelect: true 
      } 
    });
  };

  return (
    <div className="container-fluid py-4">
      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-speedometer2 me-2"></i>Doctor Dashboard</h4>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" size="sm" onClick={() => { refetchVisits(); refetchAdmitted(); }}>
            <i className="bi bi-arrow-clockwise me-1"></i>Refresh
          </Button>
        </div>
      </div>

      <div className="dashboard-row mb-4">
        <div className="stats-card">
          <div className="stats-icon primary"><i className="bi bi-calendar-check"></i></div>
          <div className="stats-content">
            <h6>Waiting Patients</h6>
            <h3>{visits.filter(v => v.status !== 'Completed').length}</h3>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon warning"><i className="bi bi-hospital"></i></div>
          <div className="stats-content">
            <h6>Admitted (IP)</h6>
            <h3>{admitted.length}</h3>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon success"><i className="bi bi-check-circle"></i></div>
          <div className="stats-content">
            <h6>Completed Today</h6>
            <h3>{visits.filter(v => v.status === 'Completed').length}</h3>
          </div>
        </div>
      </div>

      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
        <Nav variant="pills" className="mb-4 bg-white p-2 rounded shadow-sm">
          <Nav.Item>
            <Nav.Link eventKey="today">Today's OP Visits ({visits.length})</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="admitted">Admitted Patients (IP) ({admitted.length})</Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="today">
            <Card className="shadow-sm border-0">
              <Card.Body className="p-0">
                {visitsLoading ? (
                  <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>
                ) : visits.length === 0 ? (
                  <div className="p-5 text-center text-muted">No visits scheduled for today.</div>
                ) : (
                  <Table hover responsive className="mb-0 align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Token</th>
                        <th>Patient Name</th>
                        <th>UHID</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visits.map((v) => (
                        <tr key={v.id} className={v.status === 'Completed' ? 'opacity-75' : ''}>
                          <td><Badge bg="primary">{v.token}</Badge></td>
                          <td>
                            <div className="fw-bold">{v.fullName}</div>
                            <small className="text-muted">{v.age} yrs / {v.gender}</small>
                          </td>
                          <td><code className="text-primary">{v.uhid}</code></td>
                          <td>{v.department}</td>
                          <td>
                            <Badge bg={v.status === 'Completed' ? 'success' : 'warning'} text={v.status === 'Completed' ? 'white' : 'dark'}>
                              {v.status}
                            </Badge>
                          </td>
                          <td className="text-end">
                            <Button variant={v.status === 'Completed' ? 'outline-primary' : 'primary'} size="sm" onClick={() => handleConsult(v)}>
                              {v.status === 'Completed' ? 'View' : 'Consult'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>

          <Tab.Pane eventKey="admitted">
            <Card className="shadow-sm border-0">
              <Card.Body className="p-0">
                {admittedLoading ? (
                  <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>
                ) : admitted.length === 0 ? (
                  <div className="p-5 text-center text-muted">No patients currently admitted.</div>
                ) : (
                  <Table hover responsive className="mb-0 align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Ward / Bed</th>
                        <th>Patient Name</th>
                        <th>UHID</th>
                        <th>Admission Date</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admitted.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="fw-bold">{p.ward}</div>
                            <Badge bg="info" className="bg-opacity-10 text-info border border-info">Bed: {p.bedNumber}</Badge>
                          </td>
                          <td>
                            <div className="fw-bold">{p.fullName}</div>
                            <small className="text-muted">{p.age} yrs / {p.gender}</small>
                          </td>
                          <td><code className="text-primary">{p.uhid}</code></td>
                          <td>{new Date(p.admissionDate).toLocaleDateString()}</td>
                          <td className="text-end">
                            <Button variant="primary" size="sm" onClick={() => handleConsult(p, true)}>
                              Round / Prescribe
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>
    </div>
  );
};

export default DoctorDashboard;
