import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labService, userService } from '../../services';
import { Modal, Button, Form, Table, Badge, Nav, Tab, Card } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { LAB_TEST_FIELDS, COMMON_LAB_FIELDS } from '../../utils/labFields';

const LabDashboard = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTest, setSelectedTest] = useState(null);
  const [showResultModal, setShowModal] = useState(false);
  const [resultData, setResultData] = useState({});

  const { data: pending = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['pendingTests'],
    queryFn: async () => {
      const response = await labService.getPending();
      return response.data;
    },
  });

  const { data: inProgress = [], isLoading: ipLoading } = useQuery({
    queryKey: ['inProgressTests'],
    queryFn: async () => {
      const response = await labService.getInProgress();
      return response.data;
    },
  });

  const { data: completed = [], isLoading: completedLoading } = useQuery({
    queryKey: ['completedTests'],
    queryFn: async () => {
      const response = await labService.getCompleted();
      return response.data;
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await userService.getAll();
      return response.data;
    },
  });

  const labTechnicians = useMemo(() => {
    return users.filter(u => u.role === 'LAB').map(u => u.fullName);
  }, [users]);

  const openPrintDialog = async (testId) => {
    try {
      const response = await labService.generateReport(testId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.addEventListener('load', () => {
          printWindow.print();
        });
      }
    } catch (error) {
      console.error('Print error:', error);
      toast.error('Failed to generate printable report');
    }
  };

  const startMutation = useMutation({
    mutationFn: labService.startTest,
    onSuccess: () => {
      queryClient.invalidateQueries(['pendingTests']);
      queryClient.invalidateQueries(['inProgressTests']);
      toast.success('Test status updated to In Progress');
    },
  });

  const submitMutation = useMutation({
    mutationFn: ({ id, result, resultDataJson, additionalFields }) => 
      labService.submitResult(id, result, resultDataJson, additionalFields),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['inProgressTests']);
      queryClient.invalidateQueries(['completedTests']);
      setShowModal(false);
      toast.success('Lab results submitted successfully');
      // Automatically open print dialog
      openPrintDialog(variables.id);
    },
  });

  const filteredTests = useMemo(() => {
    let list = [];
    if (activeTab === 'pending') list = pending;
    else if (activeTab === 'in-progress') list = inProgress;
    else list = completed;

    if (!searchTerm) return list;
    return list.filter(t => 
      t.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [activeTab, pending, inProgress, completed, searchTerm]);

  const handleOpenResults = (test) => {
    setSelectedTest(test);
    try {
      const existingData = test.resultData ? JSON.parse(test.resultData) : {};
      const initialData = {
        sampleId: test.sampleId || '',
        machineUsed: test.machineUsed || '',
        methodUsed: test.methodUsed || '',
        technicianName: test.technicianName || '',
        ...existingData
      };
      setResultData(initialData);
    } catch (e) {
      setResultData({});
    }
    setShowModal(true);
  };

  const handleResultChange = (name, value) => {
    setResultData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitResults = (e) => {
    e.preventDefault();
    const summary = resultData.remarks || `Results for ${selectedTest.testName}`;
    
    const commonFields = ['sampleId', 'machineUsed', 'methodUsed', 'technicianName'];
    const additionalFields = {};
    const testSpecificData = { ...resultData };
    
    commonFields.forEach(f => {
      if (resultData[f]) {
        additionalFields[f] = resultData[f];
      }
    });

    submitMutation.mutate({ 
      id: selectedTest.id, 
      result: summary, 
      resultDataJson: JSON.stringify(testSpecificData),
      additionalFields
    });
  };

  return (
    <div className="container-fluid py-4">
      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-clipboard-data me-2"></i>Laboratory Operations</h4>
        <div className="input-group" style={{ maxWidth: '350px' }}>
          <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
          <input 
            type="text" 
            className="form-control border-start-0 shadow-none" 
            placeholder="Search by Patient or Test..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="dashboard-row mb-4">
        <div className="stats-card pointer" onClick={() => setActiveTab('pending')}>
          <div className="stats-icon warning"><i className="bi bi-hourglass-split"></i></div>
          <div className="stats-content"><h6>Waiting</h6><h3>{pending.length}</h3></div>
        </div>
        <div className="stats-card pointer" onClick={() => setActiveTab('in-progress')}>
          <div className="stats-icon primary"><i className="bi bi-gear-wide-connected"></i></div>
          <div className="stats-content"><h6>In Progress</h6><h3>{inProgress.length}</h3></div>
        </div>
        <div className="stats-card pointer" onClick={() => setActiveTab('completed')}>
          <div className="stats-icon success"><i className="bi bi-check-circle"></i></div>
          <div className="stats-content"><h6>Completed Today</h6><h3>{completed.length}</h3></div>
        </div>
      </div>

      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
        <Nav variant="pills" className="mb-4 bg-white p-2 rounded shadow-sm">
          <Nav.Item><Nav.Link eventKey="pending">Waiting ({pending.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="in-progress">Processing ({inProgress.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="completed">Completed</Nav.Link></Nav.Item>
        </Nav>

        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>Patient Detail</th>
                  <th>Test Name</th>
                  <th>Requested By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests.map((test) => (
                  <tr key={test.id}>
                    <td>
                      <div className="fw-bold">{test.patientName}</div>
                      <div className="small">
                        <span className="badge bg-primary bg-opacity-10 text-primary me-2">{test.uhid}</span>
                        <span className="text-muted">{test.age || 'N/A'} yrs / {test.gender || 'N/A'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="fw-semibold">{test.testName}</div>
                      <small className="text-muted">Bill ID: {test.billingId}</small>
                    </td>
                    <td>Dr. {test.doctorName || 'N/A'}</td>
                    <td>{new Date(test.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Badge bg={test.status === 'PENDING' ? 'warning' : test.status === 'IN_PROGRESS' ? 'primary' : 'success'}>
                        {test.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="text-end">
                      {test.status === 'PENDING' && (
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => startMutation.mutate(test.id)}
                          disabled={startMutation.isPending}
                        >
                          Start Processing
                        </Button>
                      )}
                      {test.status === 'IN_PROGRESS' && (
                        <Button 
                          variant="primary" 
                          size="sm"
                          onClick={() => handleOpenResults(test)}
                        >
                          Enter Readings
                        </Button>
                      )}
                      {test.status === 'COMPLETED' && (
                        <div className="d-flex justify-content-end gap-2">
                          <Button variant="outline-primary" size="sm" onClick={() => openPrintDialog(test.id)}>
                            <i className="bi bi-printer me-1"></i> Print
                          </Button>
                          <Button variant="outline-secondary" size="sm" onClick={() => handleOpenResults(test)}>
                            View
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTests.length === 0 && (
                  <tr><td colSpan="6" className="text-center py-5 text-muted">No tests found in this category.</td></tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Tab.Container>

      {/* Result Entry Modal */}
      <Modal show={showResultModal} onHide={() => setShowModal(false)} size="xl" scrollable>
        <Form onSubmit={handleSubmitResults}>
          <Modal.Header closeButton className="bg-light">
            <Modal.Title>
              {selectedTest?.testName} - Result Entry
              <div className="small text-muted fs-6">Patient: {selectedTest?.patientName} ({selectedTest?.uhid})</div>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <div className="row g-4">
              {/* Left Column: Common Fields */}
              <div className="col-lg-4 border-end">
                <h6 className="fw-bold mb-3 border-bottom pb-2">Common Metadata</h6>
                <div className="bg-info bg-opacity-10 p-3 rounded mb-3">
                  <div className="row g-2">
                    <div className="col-6">
                      <small className="text-muted d-block small fw-bold">AGE</small>
                      <span className="fw-bold">{selectedTest?.age || 'N/A'} yrs</span>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block small fw-bold">GENDER</small>
                      <span className="fw-bold">{selectedTest?.gender || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                {COMMON_LAB_FIELDS.map(field => (
                  <Form.Group className="mb-3" key={field.name}>
                    <Form.Label className="small fw-bold">{field.label}</Form.Label>
                    {field.isTechnician ? (
                      <Form.Select 
                        size="sm"
                        value={resultData[field.name] || ''}
                        onChange={(e) => handleResultChange(field.name, e.target.value)}
                        required
                      >
                        <option value="">-- Select Technician --</option>
                        {labTechnicians.map(name => <option key={name} value={name}>{name}</option>)}
                      </Form.Select>
                    ) : field.type === 'select' ? (
                      <Form.Select 
                        size="sm"
                        value={resultData[field.name] || ''}
                        onChange={(e) => handleResultChange(field.name, e.target.value)}
                      >
                        <option value="">-- Select --</option>
                        {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </Form.Select>
                    ) : field.type === 'textarea' ? (
                      <Form.Control 
                        as="textarea" rows={2} size="sm"
                        value={resultData[field.name] || ''}
                        onChange={(e) => handleResultChange(field.name, e.target.value)}
                      />
                    ) : (
                      <Form.Control 
                        type={field.type} size="sm"
                        value={resultData[field.name] || ''}
                        onChange={(e) => handleResultChange(field.name, e.target.value)}
                      />
                    )}
                  </Form.Group>
                ))}
              </div>

              {/* Right Column: Test Specific Fields */}
              <div className="col-lg-8">
                <h6 className="fw-bold mb-3 border-bottom pb-2">Test Specific Readings</h6>
                {LAB_TEST_FIELDS[selectedTest?.testName] ? (
                  LAB_TEST_FIELDS[selectedTest.testName].sections.map((section, sidx) => (
                    <div key={sidx} className="mb-4 bg-light p-3 rounded shadow-sm">
                      <div className="fw-bold text-primary mb-3 small text-uppercase">{section.title}</div>
                      <div className="row g-3">
                        {section.fields.map(field => (
                          <div className={field.type === 'textarea' ? 'col-12' : 'col-md-6'} key={field.name}>
                            <Form.Label className="small fw-semibold">{field.label} {field.unit && `(${field.unit})`}</Form.Label>
                            {field.type === 'select' ? (
                              <Form.Select 
                                size="sm"
                                value={resultData[field.name] || ''}
                                onChange={(e) => handleResultChange(field.name, e.target.value)}
                              >
                                <option value="">-- Select --</option>
                                {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                              </Form.Select>
                            ) : field.type === 'textarea' ? (
                              <Form.Control 
                                as="textarea" rows={2} size="sm"
                                value={resultData[field.name] || ''}
                                onChange={(e) => handleResultChange(field.name, e.target.value)}
                              />
                            ) : (
                              <Form.Control 
                                type={field.type} size="sm"
                                value={resultData[field.name] || ''}
                                onChange={(e) => handleResultChange(field.name, e.target.value)}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    No predefined template found for "{selectedTest?.testName}". Please enter findings in the remarks section manually.
                  </div>
                )}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
            {selectedTest?.status !== 'COMPLETED' ? (
              <Button 
                variant="success" 
                type="submit" 
                disabled={submitMutation.isPending}
                className="px-4"
              >
                {submitMutation.isPending ? 'Saving...' : 'Finalize & Complete'}
              </Button>
            ) : (
              <Button variant="primary" onClick={() => openPrintDialog(selectedTest.id)}>
                <i className="bi bi-printer me-2"></i> Re-print Report
              </Button>
            )}
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default LabDashboard;
