import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { billingService } from '../../services';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';

const CreateBill = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  
  const [billItems, setBillItems] = useState([{ testName: '', price: 0, quantity: 1 }]);
  const [uhid, setUhid] = useState(state.uhid || '');

  // Fetch pending recommendations for this UHID
  const { data: recommendations = [], isLoading: isLoadingRecs } = useQuery({
    queryKey: ['billingRecs', uhid],
    queryFn: async () => {
      if (!uhid) return [];
      const response = await billingService.getRecommendations(uhid);
      return response.data;
    },
    enabled: !!uhid,
  });

  // Automatically populate bill items when recommendations are fetched
  useEffect(() => {
    // If we came from dashboard with specific selected recommendations, use those ONLY
    if (state.recommendations && state.recommendations.length > 0) {
      const items = state.recommendations.map(r => ({
        id: r.id,
        testName: r.testName,
        price: r.price || 0,
        quantity: r.quantity || 1,
      }));
      setBillItems(items);
      return; // Stop here, don't let the auto-fetch override
    }

    if (recommendations && recommendations.length > 0) {
      const items = recommendations.map(r => ({
        id: r.id,
        testName: r.testName,
        price: r.price || 0,
        quantity: r.quantity || 1,
      }));
      setBillItems(items);
      toast.success(`Loaded ${items.length} pending items from doctor`);
    }
  }, [recommendations, state.recommendations]);

  const createBillMutation = useMutation({
    mutationFn: billingService.createBill,
    onSuccess: (response) => {
      toast.success(`Bill created successfully! Billing ID: ${response.data.billingId}`);
      navigate('/billing/dashboard');
    },
    onError: () => {
      toast.error('Failed to create bill');
    },
  });

  const formik = useFormik({
    initialValues: {
      uhid: state.uhid || '',
      patientName: state.patientName || '',
    },
    enableReinitialize: true,
    onSubmit: (values) => {
      const totalAmount = billItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      createBillMutation.mutate({
        uhid: values.uhid,
        patientName: values.patientName || 'Patient',
        totalAmount,
        items: billItems,
        itemIds: billItems.filter(i => i.id).map(i => i.id),
      });
    },
  });

  const handleUhidChange = (e) => {
    const val = e.target.value;
    formik.setFieldValue('uhid', val);
    // Debounce or search after blur if preferred, but for now simple state update
    setUhid(val);
  };

  const addBillItem = () => {
    setBillItems([...billItems, { testName: '', price: 0, quantity: 1 }]);
  };

  const removeBillItem = (index) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  const updateBillItem = (index, field, value) => {
    const updated = [...billItems];
    updated[index] = { 
      ...updated[index], 
      [field]: field === 'price' || field === 'quantity' ? parseFloat(value) || 0 : value 
    };
    setBillItems(updated);
  };

  const totalAmount = billItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-receipt me-2"></i>Create Bill</h4>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <form onSubmit={formik.handleSubmit}>
            <div className="row mb-4">
              <div className="col-md-6">
                <label className="form-label fw-bold">Patient UHID *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><i className="bi bi-person-badge"></i></span>
                  <input
                    type="text"
                    className="form-control"
                    name="uhid"
                    value={formik.values.uhid}
                    onChange={handleUhidChange}
                    required
                    placeholder="Enter UHID (e.g., UHID-00001)"
                  />
                </div>
                {isLoadingRecs && <small className="text-primary mt-1"><span className="spinner-border spinner-border-sm me-1"></span>Checking for pending doctor orders...</small>}
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Patient Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="patientName"
                  value={formik.values.patientName}
                  onChange={formik.handleChange}
                  placeholder="Patient name"
                />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-secondary text-uppercase small">Billable Items</h6>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={addBillItem}
              >
                <i className="bi bi-plus-circle me-1"></i>Add Row
              </button>
            </div>

            <div className="border rounded overflow-hidden">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: '50%' }}>Description</th>
                    <th>Price (₹)</th>
                    <th>Qty</th>
                    <th>Subtotal (₹)</th>
                    <th style={{ width: '50px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {billItems.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm border-0 bg-transparent"
                          placeholder="Item description"
                          value={item.testName}
                          onChange={(e) => updateBillItem(idx, 'testName', e.target.value)}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control form-control-sm border-0 bg-transparent"
                          value={item.price}
                          onChange={(e) => updateBillItem(idx, 'price', e.target.value)}
                          required
                          step="0.01"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control form-control-sm border-0 bg-transparent"
                          value={item.quantity}
                          onChange={(e) => updateBillItem(idx, 'quantity', e.target.value)}
                          min="1"
                          style={{ width: '60px' }}
                        />
                      </td>
                      <td className="fw-bold">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm text-danger"
                          onClick={() => removeBillItem(idx)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-light fw-bold">
                  <tr>
                    <td colSpan="3" className="text-end">Grand Total</td>
                    <td colSpan="2" className="fs-5 text-primary">₹{totalAmount.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4 pt-3 border-top">
              <button
                type="button"
                className="btn btn-light px-4"
                onClick={() => navigate('/billing/dashboard')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary px-5"
                disabled={createBillMutation.isPending || billItems.length === 0 || !formik.values.uhid}
              >
                {createBillMutation.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Finalize Bill & Collect
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateBill;
