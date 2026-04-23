import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doctorService, patientService, labService, prescriptionService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge, Modal, Button, Form, Table, Tab, Nav, ListGroup } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { debounce } from 'lodash';

const Consultation = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [medicineSearch, setMedicineSearch] = useState('');
  const [debouncedMedicineSearch, setDebouncedMedicineSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeVisit, setActiveVisit] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [currentMedications, setCurrentMedications] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [patientPrescriptions, setPatientPrescriptions] = useState([]);
  const [notes, setNotes] = useState('');
  const [prescriptionItems, setPrescriptionItems] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [activeTab, setActiveTab] = useState('prescription');
  const [sendDirect, setSendDirect] = useState(false);

  // Discharge modal state
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [extraExpenses, setExtraExpenses] = useState([{ name: '', price: 0 }]);

  // Debounce medicine search
  const debouncedSearch = useCallback(
    debounce((nextValue) => setDebouncedMedicineSearch(nextValue), 300),
    []
  );

  useEffect(() => {
    debouncedSearch(medicineSearch);
  }, [medicineSearch, debouncedSearch]);

  const lastVisit = useMemo(() => {
    if (!patientHistory || patientHistory.length === 0) return null;
    
    // If we have an active visit (e.g. from dashboard), 
    // the truly PREVIOUS visit is the first one in history that is NOT the active one.
    if (activeVisit) {
      return patientHistory.find(v => String(v.id) !== String(activeVisit.id)) || null;
    }
    
    // If no active visit yet (just searched patient), history[0] is the latest.
    return patientHistory[0];
  }, [patientHistory, activeVisit]);

  const viewRx = async (rxId) => {
    try {
      const response = await prescriptionService.generatePrescription(rxId);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch (error) { toast.error('Failed to open prescription'); }
  };

  const viewLabReport = async (testId) => {
    try {
      const response = await labService.generateReport(testId);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch (error) { toast.error('Failed to open lab report'); }
  };

  // Handlers
  const handleSelectPatient = async (patientData) => {
    const uhid = patientData.uhid;
    const patientName = patientData.fullName || patientData.name;
    setSelectedPatient({ ...patientData, uhid, fullName: patientName });
    if (patientData.id && !patientData.dob) setActiveVisit(patientData);
    setSearchQuery('');
    
    try {
      const historyResponse = await doctorService.getPatientHistory(uhid);
      setPatientHistory(historyResponse.data);
      
      const medsRes = await doctorService.getPatientMedications(uhid);
      setCurrentMedications(medsRes.data);

      const rxResponse = await doctorService.getPatientPrescriptions(uhid);
      setPatientPrescriptions(rxResponse.data);

      const labsRes = await doctorService.getLabResults(uhid);
      setLabReports(labsRes.data.filter(l => l.status === 'COMPLETED'));

      if (!activeVisit && historyResponse.data.length > 0) setActiveVisit(historyResponse.data[0]);
    } catch (error) { toast.error('Failed to load history'); }
  };

  const handleDischargeSubmit = (e) => {
    e.preventDefault();
    markDischargeMutation.mutate({
      uhid: selectedPatient.uhid,
      doctorName: user?.name || 'Unknown',
      expenses: extraExpenses.filter(exp => exp.name)
    });
  };

  const calculateQuantity = (frequency, duration) => {
    if (!frequency || !duration) return 1;
    let daily = 1;
    if (frequency === '1-0-1' || frequency === 'BD') daily = 2;
    if (frequency === '1-1-1' || frequency === 'TID') daily = 3;
    if (frequency === '1-1-1-1' || frequency === 'QID') daily = 4;
    let days = parseInt(duration) || 1;
    return daily * days;
  };

  const updateMedicine = (index, field, value) => {
    const updated = [...prescriptionItems];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'frequency' || field === 'duration') {
      updated[index].quantity = calculateQuantity(updated[index].frequency, updated[index].duration);
    }
    setPrescriptionItems(updated);
  };

  const updateLabTest = (index, field, value) => {
    const updated = [...labTests];
    if (field === 'id') {
      const def = labTestDefinitions.find(d => String(d.id) === String(value));
      if (def) updated[index] = { ...updated[index], id: def.id, name: def.name, price: def.price };
    } else {
      updated[index] = { ...updated[index], [field]: field === 'price' ? parseFloat(value) || 0 : value };
    }
    setLabTests(updated);
  };

  // Mutations
  const markDischargeMutation = useMutation({
    mutationFn: doctorService.markDischarge,
    onSuccess: () => {
      toast.success('Patient marked as Ready for Discharge');
      setShowDischargeModal(false);
      navigate('/doctor/dashboard');
    },
    onError: () => toast.error('Failed to mark discharge'),
  });

  const saveNotesMutation = useMutation({
    mutationFn: ({ visitId, notes }) => doctorService.saveNotes(visitId, notes),
    onSuccess: () => {
      toast.success('Notes saved successfully');
      queryClient.invalidateQueries(['patientHistory', selectedPatient?.uhid]);
    },
  });

  const createPrescriptionMutation = useMutation({
    mutationFn: (data) => doctorService.createPrescription(data),
    onSuccess: (response) => {
      toast.success('Prescription created');
      setPrescriptionItems([]);
      if (response.data && response.data.id) {
        viewRx(response.data.id);
      }
      if (selectedPatient) handleSelectPatient(selectedPatient);
    },
  });

  const addRecommendationMutation = useMutation({
    mutationFn: (data) => doctorService.addRecommendation(data),
    onSuccess: () => {
      toast.success('Lab recommendations added');
      setLabTests([]);
      if (selectedPatient) handleSelectPatient(selectedPatient);
    },
  });

  const completeConsultationMutation = useMutation({
    mutationFn: doctorService.completeVisit,
    onSuccess: () => {
      toast.success('Consultation completed');
      navigate('/doctor/dashboard');
    },
  });

  useEffect(() => {
    if (location.state?.patient && location.state?.autoSelect) {
      handleSelectPatient(location.state.patient);
      if (location.state.patient.isAdmitted) setSendDirect(true);
    }
  }, [location.state]);

  const { data: searchResults = [] } = useQuery({
    queryKey: ['patientSearch', searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return [];
      const response = await patientService.searchRealtime(searchQuery);
      return response.data;
    },
    enabled: searchQuery.length >= 2 && !selectedPatient,
  });

  const { data: medicineResults = [] } = useQuery({
    queryKey: ['medicineSearch', debouncedMedicineSearch],
    queryFn: async () => {
      if (debouncedMedicineSearch.length < 2) return [];
      const response = await doctorService.searchMedicines(debouncedMedicineSearch);
      return response.data;
    },
    enabled: debouncedMedicineSearch.length >= 2,
  });

  const { data: labTestDefinitions = [] } = useQuery({
    queryKey: ['labTestDefinitions'],
    queryFn: async () => {
      const response = await doctorService.getLabTestDefinitions();
      return response.data;
    },
  });

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4><i className="bi bi-stethoscope me-2"></i>Consultation</h4>
        <div className="d-flex gap-2">
          {selectedPatient?.isAdmitted && (
            <Button variant="outline-danger" onClick={() => setShowDischargeModal(true)}>
              <i className="bi bi-box-arrow-right me-2"></i>Plan Discharge
            </Button>
          )}
          {selectedPatient && activeVisit && (
            <Button variant="success" onClick={() => completeConsultationMutation.mutate(activeVisit.id)}>
              <i className="bi bi-check2-all me-2"></i>Complete Consultation
            </Button>
          )}
        </div>
      </div>

      {!selectedPatient ? (
        <div className="card shadow-sm"><div className="card-body p-5 text-center">
          <input type="text" className="form-control form-control-lg mx-auto shadow-none" style={{ maxWidth: '500px' }} placeholder="Search Patient..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} autoFocus />
          <div className="list-group mt-3 mx-auto" style={{ maxWidth: '500px' }}>
            {searchResults.map(p => <button key={p.uhid} className="list-group-item list-group-item-action" onClick={() => handleSelectPatient(p)}>{p.fullName} ({p.uhid})</button>)}
          </div>
        </div></div>
      ) : (
        <>
          <div className="card mb-4 bg-light shadow-sm">
            <div className="card-body py-3 d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0 text-primary">{selectedPatient.fullName} ({selectedPatient.uhid})</h5>
                <small className="text-muted fw-bold">{selectedPatient.age} yrs / {selectedPatient.gender} | {selectedPatient.isAdmitted ? 'IN-PATIENT' : 'OUT-PATIENT'}</small>
              </div>
              <div className="d-flex align-items-center gap-3">
                <Form.Check type="switch" label="Direct Flow" checked={sendDirect} onChange={(e) => setSendDirect(e.target.checked)} />
                <Button variant="sm" className="btn-light" onClick={() => setSelectedPatient(null)}>Change Patient</Button>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm bg-primary bg-opacity-10 border-start border-4 border-primary">
                <div className="card-body py-2">
                  <small className="text-uppercase fw-bold text-primary" style={{fontSize: '0.7rem'}}>Previous Chief Complaint:</small>
                  <p className="mb-0 fw-semibold">{lastVisit?.complaint || 'No record found'}</p>
                  {lastVisit && <small className="text-muted">Date: {new Date(lastVisit.date).toLocaleDateString()}</small>}
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card h-100 border-0 shadow-sm bg-success bg-opacity-10 border-start border-4 border-success">
                <div className="card-body py-2">
                  <small className="text-uppercase fw-bold text-success" style={{fontSize: '0.7rem'}}>Active Medications:</small>
                  <div className="d-flex flex-wrap gap-1 mt-1">
                    {currentMedications.length > 0 ? currentMedications.map((m, i) => (
                      <Badge key={i} bg="success" className="text-white border-0 fw-normal shadow-sm">
                        {m.medicineName || m.name}
                      </Badge>
                    )) : <span className="small text-muted">No active medications</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Tab.Container activeKey={activeTab} onSelect={k => setActiveTab(k)}>
            <Nav variant="tabs" className="mb-4">
              <Nav.Item><Nav.Link eventKey="prescription">Prescription</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="lab">Lab Tests</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="notes">Notes</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="history">Medical History</Nav.Link></Nav.Item>
            </Nav>

            <Tab.Content>
              <Tab.Pane eventKey="prescription">
                <div className="mb-3 position-relative">
                  <Form.Control type="text" placeholder="Search and add medicine..." value={medicineSearch} onChange={e => setMedicineSearch(e.target.value)} />
                  {medicineResults.length > 0 && <ListGroup className="position-absolute w-100 shadow" style={{zIndex: 100}}>
                    {medicineResults.map(m => <ListGroup.Item key={m.id} action onClick={() => {
                      setPrescriptionItems([...prescriptionItems, { name: m.name, dosage: '', frequency: '', duration: '', quantity: 1, food: 'After Food' }]);
                      setMedicineSearch('');
                    }}>{m.name} (Stock: {m.stockQuantity})</ListGroup.Item>)}
                  </ListGroup>}
                </div>
                <Table hover responsive>
                  <thead className="table-light"><tr><th>Medicine</th><th>Freq</th><th>Duration</th><th>Qty</th><th>Instructions</th><th></th></tr></thead>
                  <tbody>
                    {prescriptionItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">{item.name}</td>
                        <td>
                          <Form.Select size="sm" value={item.frequency} onChange={e => updateMedicine(idx, 'frequency', e.target.value)}>
                            <option value="">-</option>
                            <option value="1-0-0">1-0-0</option><option value="0-1-0">0-1-0</option><option value="0-0-1">0-0-1</option>
                            <option value="1-0-1">1-0-1 (BD)</option><option value="1-1-1">1-1-1 (TID)</option>
                          </Form.Select>
                        </td>
                        <td><Form.Control size="sm" value={item.duration} onChange={e => updateMedicine(idx, 'duration', e.target.value)} placeholder="e.g. 5 Days" /></td>
                        <td><Form.Control size="sm" type="number" value={item.quantity} onChange={e => updateMedicine(idx, 'quantity', e.target.value)} style={{width: '75px'}} /></td>
                        <td><Form.Select size="sm" value={item.food} onChange={e => updateMedicine(idx, 'food', e.target.value)}><option value="After Food">After Food</option><option value="Before Food">Before Food</option></Form.Select></td>
                        <td><Button variant="link" className="text-danger" onClick={() => setPrescriptionItems(prescriptionItems.filter((_, i) => i !== idx))}><i className="bi bi-trash"></i></Button></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <div className="d-flex justify-content-end mt-3"><Button onClick={() => createPrescriptionMutation.mutate({uhid: selectedPatient.uhid, patientName: selectedPatient.fullName, doctorName: user?.name, medications: prescriptionItems, sendDirect})} disabled={prescriptionItems.length === 0}>Send Prescription</Button></div>
              </Tab.Pane>

              <Tab.Pane eventKey="lab">
                <Button variant="outline-primary" size="sm" className="mb-3" onClick={() => setLabTests([...labTests, { id: '', name: '', price: 0 }])}>+ Add Test</Button>
                <Table hover responsive>
                  <thead className="table-light"><tr><th>Test Name</th><th>Price</th><th></th></tr></thead>
                  <tbody>
                    {labTests.map((t, idx) => {
                      return <tr key={idx}>
                        <td>
                          <Form.Select 
                            value={t.id || ''} 
                            onChange={e => updateLabTest(idx, 'id', e.target.value)}
                          >
                            <option value="">Select</option>
                            {labTestDefinitions.map(def => (
                              <option key={def.id} value={def.id}>{def.name}</option>
                            ))}
                          </Form.Select>
                        </td>
                        <td>₹{t.price}</td>
                        <td><Button variant="link" className="text-danger" onClick={() => setLabTests(labTests.filter((_, i) => i !== idx))}><i className="bi bi-trash"></i></Button></td>
                      </tr>
                    })}
                  </tbody>
                </Table>
                <div className="d-flex justify-content-end mt-3"><Button onClick={() => addRecommendationMutation.mutate({uhid: selectedPatient.uhid, doctorName: user?.name, tests: labTests, sendDirect, visitId: activeVisit?.id})} disabled={labTests.length === 0}>Send to Billing</Button></div>
              </Tab.Pane>

              <Tab.Pane eventKey="notes">
                <Form.Control as="textarea" rows={10} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Findings..." />
                <div className="d-flex justify-content-end mt-3"><Button onClick={() => saveNotesMutation.mutate({visitId: activeVisit?.id, notes})}>Save Notes</Button></div>
              </Tab.Pane>

              <Tab.Pane eventKey="history">
                <div className="row g-4">
                  <div className="col-md-7 border-end">
                    <h6 className="fw-bold mb-3 border-bottom pb-2">Previous Visits & Notes</h6>
                    {patientHistory.map(v => (
                      <div key={v.id} className="p-3 border rounded mb-3 bg-white shadow-sm">
                        <div className="d-flex justify-content-between">
                          <span className="fw-bold text-primary">{new Date(v.date).toLocaleDateString()}</span>
                          <Badge bg="light" text="dark" className="border">{v.visitType}</Badge>
                        </div>
                        <div className="mt-2 small text-muted">Chief Complaint: <strong>{v.complaint || 'N/A'}</strong></div>
                        <p className="mt-2 small text-secondary" style={{whiteSpace: 'pre-wrap'}}>{v.notes || 'No notes.'}</p>
                      </div>
                    ))}
                  </div>
                  <div className="col-md-5">
                    <h6 className="fw-bold mb-3 border-bottom pb-2">Orders & Reports</h6>
                    <div className="mb-4">
                      <small className="text-muted fw-bold d-block mb-2 text-uppercase" style={{fontSize: '0.7rem'}}>Prescriptions:</small>
                      {patientPrescriptions.map(p => (
                        <div key={p.id} className="d-flex justify-content-between align-items-center p-2 border rounded mb-2 bg-white small shadow-sm">
                          <span>Rx #{p.id} ({new Date(p.date).toLocaleDateString()})</span>
                          <Button size="sm" variant="link" onClick={() => viewRx(p.id)}>View PDF</Button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <small className="text-muted fw-bold d-block mb-2 text-uppercase" style={{fontSize: '0.7rem'}}>Lab Reports:</small>
                      {labReports.map(l => (
                        <div key={l.id} className="d-flex justify-content-between align-items-center p-2 border rounded mb-2 bg-white small shadow-sm">
                          <span>{l.testName} ({new Date(l.completedAt).toLocaleDateString()})</span>
                          <Button size="sm" variant="link" onClick={() => viewLabReport(l.id)}>Report</Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        </>
      )}

      <Modal show={showDischargeModal} onHide={() => setShowDischargeModal(false)} size="lg">
        <Form onSubmit={handleDischargeSubmit}>
          <Modal.Header closeButton><Modal.Title>Plan Discharge</Modal.Title></Modal.Header>
          <Modal.Body>
            <Table bordered size="sm">
              <thead><tr><th>Charge Item</th><th>Price (₹)</th><th></th></tr></thead>
              <tbody>
                {extraExpenses.map((exp, idx) => (
                  <tr key={idx}>
                    <td><Form.Control size="sm" value={exp.name} onChange={e => {
                      const up = [...extraExpenses]; up[idx].name = e.target.value; setExtraExpenses(up);
                    }} /></td>
                    <td><Form.Control size="sm" type="number" value={exp.price} onChange={e => {
                      const up = [...extraExpenses]; up[idx].price = parseFloat(e.target.value); setExtraExpenses(up);
                    }} /></td>
                    <td><Button variant="link" className="text-danger p-0" onClick={() => setExtraExpenses(extraExpenses.filter((_, i) => i !== idx))}><i className="bi bi-trash"></i></Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Button variant="outline-primary" size="sm" onClick={() => setExtraExpenses([...extraExpenses, { name: '', price: 0 }])}>+ Add Charge</Button>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDischargeModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit" disabled={markDischargeMutation.isPending}>Mark Ready for Discharge</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Consultation;
