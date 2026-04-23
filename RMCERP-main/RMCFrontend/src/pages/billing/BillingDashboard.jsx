import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { billingService, doctorService, dischargeService } from '../../services';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';
import { debounce, groupBy } from 'lodash';
import { format, parseISO } from 'date-fns';
import { Badge, Button, Table, Card } from 'react-bootstrap';

const BillingDashboard = () => {
  const navigate = useNavigate();
  const [uhid, setUhid] = useState('');
  const [debouncedUhid, setDebouncedUhid] = useState('');
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  const debouncedSearch = useCallback(
    debounce((val) => {
      setDebouncedUhid(val);
      setSelectedItemIds([]);
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(uhid);
  }, [uhid, debouncedSearch]);

  const { data: recsData = [], isFetching, refetch } = useQuery({
    queryKey: ['recommendations', debouncedUhid],
    queryFn: async () => {
      if (!debouncedUhid) return [];
      const response = await billingService.getRecommendations(debouncedUhid);
      return response.data;
    },
    enabled: !!debouncedUhid,
  });

  // Fetch patient status to check if READY_FOR_DISCHARGE
  const { data: patients = [] } = useQuery({
    queryKey: ['patientDetail', debouncedUhid],
    queryFn: async () => {
      if (!debouncedUhid) return [];
      const response = await doctorService.searchPatients(debouncedUhid); 
      return response.data;
    },
    enabled: !!debouncedUhid,
  });

  // For this simple ERP, we'll try to find the patient from the first rec or search
  const activePatient = useMemo(() => {
    if (patients.length > 0) {
      // Find exact match if multiple returned
      return patients.find(p => p.uhid === debouncedUhid) || patients[0];
    }
    if (recsData.length > 0) {
      return { uhid: recsData[0].uhid, fullName: recsData[0].patientName, admissionStatus: 'PENDING_BILL' };
    }
    return null;
  }, [patients, recsData, debouncedUhid]);

  const isReadyForDischarge = activePatient?.admissionStatus === 'READY_FOR_DISCHARGE';

  const groupedRecommendations = useMemo(() => {
    return groupBy(recsData, (r) => {
      try { return format(parseISO(r.recommendedDate), 'yyyy-MM-dd'); } 
      catch (e) { return 'Unknown Date'; }
    });
  }, [recsData]);

  const sortedDates = Object.keys(groupedRecommendations).sort((a, b) => b.localeCompare(a));
  const selectedItems = recsData.filter(r => selectedItemIds.includes(r.id));
  const totalAmount = selectedItems.reduce((sum, item) => sum + (item.price || 0), 0);

  const toggleItem = (id) => {
    setSelectedItemIds(prev => prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]);
  };

  const selectAllForDate = (dateItems) => {
    const idsForDate = dateItems.map(r => r.id);
    const allSelected = idsForDate.every(id => selectedItemIds.includes(id));
    if (allSelected) setSelectedItemIds(prev => prev.filter(id => !idsForDate.includes(id)));
    else setSelectedItemIds(prev => [...new Set([...prev, ...idsForDate])]);
  };

  const handleGenerateSummary = async () => {
    if (recsData.length > 0) {
      toast.error('Please complete all pending bills before generating discharge summary');
      return;
    }
    try {
      const response = await dischargeService.generateSummary(debouncedUhid);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch (e) {
      toast.error('Error generating summary. Ensure patient is marked as discharged.');
    }
  };

  const handleGenerateBillingSummary = async () => {
    if (recsData.length > 0) {
      toast.error('Please complete all pending bills before generating billing summary');
      return;
    }
    try {
      const response = await billingService.getBillingSummary(debouncedUhid);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch (e) {
      toast.error('Error generating billing summary.');
    }
  };

  const handleFinalDischarge = async () => {
    if (recsData.length > 0) {
      return toast.error('Cannot discharge with pending items');
    }
    if (window.confirm('Mark patient as fully DISCHARGED? This will free the bed.')) {
      try {
        await dischargeService.markDischarged(debouncedUhid);
        toast.success('Patient discharged successfully');
        refetch();
      } catch (e) { toast.error('Discharge failed'); }
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-cash-stack me-2"></i>Billing & Discharge</h4>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={() => navigate('/billing/create')}>+ Custom Bill</Button>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body p-4">
          <div className="row align-items-center">
            <div className="col-md-6">
              <label className="form-label fw-bold">Search Patient (UHID / Phone)</label>
              <div className="input-group input-group-lg">
                <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                <input type="text" className="form-control border-start-0 shadow-none" placeholder="Search..." value={uhid} onChange={(e) => setUhid(e.target.value)} />
              </div>
            </div>
            <div className="col-md-6 text-md-end mt-3 mt-md-0">
              {recsData.length === 0 && !isFetching && debouncedUhid && (
                <div className="d-flex justify-content-md-end gap-2">
                  {isReadyForDischarge && (
                    <Button variant="outline-danger" onClick={handleFinalDischarge}>
                      <i className="bi bi-door-open me-2"></i>Final Discharge
                    </Button>
                  )}
                  <Button variant="success" onClick={handleGenerateBillingSummary}>
                    <i className="bi bi-receipt me-2"></i>Billing Summary
                  </Button>
                  <Button variant="danger" onClick={handleGenerateSummary}>
                    <i className="bi bi-file-earmark-pdf me-2"></i>Discharge Summary
                  </Button>
                </div>
              )}
              {activePatient?.admissionStatus === 'ADMITTED' && recsData.length > 0 && !isFetching && (
                <Badge bg="info" className="p-2 d-flex align-items-center">Patient Still Under Treatment</Badge>
              )}
              {activePatient?.admissionStatus === 'READY_FOR_DISCHARGE' && recsData.length > 0 && !isFetching && (
                <Badge bg="warning" text="dark" className="p-2">Clear Pending Bills to Discharge</Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {recsData.length > 0 ? (
        <div className="animate-fade-in">
          <div className="alert alert-warning border-0 shadow-sm d-flex justify-content-between align-items-center mb-4">
            <div>
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              <strong>{selectedItemIds.length} of {recsData.length} items selected</strong>. Total: <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>
            <Button variant="primary" disabled={selectedItemIds.length === 0} onClick={() => navigate('/billing/create', { state: { uhid: selectedItems[0].uhid, recommendations: selectedItems, patientName: selectedItems[0].patientName } })}>
              Create Bill for Selected
            </Button>
          </div>

          {sortedDates.map(date => (
            <div key={date} className="mb-4">
              <div className="d-flex align-items-center mb-2">
                <h6 className="fw-bold text-secondary mb-0 me-3">{format(parseISO(date), 'dd MMM yyyy')}</h6>
                <Button variant="link" size="sm" className="text-decoration-none p-0" onClick={() => selectAllForDate(groupedRecommendations[date])}>
                  {groupedRecommendations[date].every(r => selectedItemIds.includes(r.id)) ? 'Deselect Group' : 'Select Group'}
                </Button>
              </div>
              <div className="table-responsive rounded border shadow-sm bg-white">
                <Table hover align="middle" className="mb-0">
                  <thead className="table-light"><tr><th style={{width: '50px'}}>#</th><th>Patient</th><th>Test / Item</th><th>Doctor</th><th className="text-end">Price</th></tr></thead>
                  <tbody>
                    {groupedRecommendations[date].map((rec) => (
                      <tr key={rec.id} onClick={() => toggleItem(rec.id)} style={{ cursor: 'pointer' }} className={selectedItemIds.includes(rec.id) ? 'table-primary bg-opacity-10' : ''}>
                        <td className="text-center">
                          <input type="checkbox" className="form-check-input" checked={selectedItemIds.includes(rec.id)} onChange={(e) => { e.stopPropagation(); toggleItem(rec.id); }} />
                        </td>
                        <td><div className="fw-bold">{rec.patientName}</div><small className="text-muted">{rec.uhid}</small></td>
                        <td>{rec.testName}</td>
                        <td>{rec.doctorName}</td>
                        <td className="text-end fw-bold">₹{rec.price?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          ))}
        </div>
      ) : debouncedUhid && !isFetching && (
        <div className="text-center py-5 bg-white rounded shadow-sm">
          <i className="bi bi-check-circle fs-1 text-success opacity-25"></i>
          <h5 className="mt-3">All Clear! No pending items.</h5>
          <p className="text-muted">
            {isReadyForDischarge ? 'Patient is cleared for final discharge.' : 'Search a patient to view pending bills.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default BillingDashboard;
