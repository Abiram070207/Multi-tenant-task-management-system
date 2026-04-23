import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicineService } from '../../services';
import DataTable from '../../components/DataTable';
import { Modal, Button, Form } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';

const MedicineInventory = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const { data: medicines = [], isLoading } = useQuery({
    queryKey: ['medicines'],
    queryFn: async () => {
      const response = await medicineService.getAll();
      return response.data;
    },
  });

  const createMedicine = useMutation({
    mutationFn: medicineService.add,
    onSuccess: () => {
      queryClient.invalidateQueries(['medicines']);
      toast.success('Medicine added successfully');
      setShowModal(false);
      formik.resetForm();
    },
    onError: () => toast.error('Failed to add medicine'),
  });

  const updateMedicine = useMutation({
    mutationFn: ({ id, medicine }) => medicineService.update(id, medicine),
    onSuccess: () => {
      queryClient.invalidateQueries(['medicines']);
      toast.success('Medicine updated successfully');
      setShowModal(false);
      formik.resetForm();
    },
    onError: () => toast.error('Failed to update medicine'),
  });

  const deleteMedicine = useMutation({
    mutationFn: (id) => medicineService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['medicines']);
      toast.success('Medicine deleted successfully');
    },
    onError: () => toast.error('Failed to delete medicine'),
  });

  const formik = useFormik({
    initialValues: {
      name: '',
      type: 'Tablet',
      stockQuantity: 0,
      price: 0,
    },
    onSubmit: (values) => {
      if (selectedMedicine) {
        updateMedicine.mutate({ id: selectedMedicine.id, medicine: values });
      } else {
        createMedicine.mutate(values);
      }
    },
  });

  const handleEdit = (medicine) => {
    setSelectedMedicine(medicine);
    formik.setValues({
      name: medicine.name || '',
      type: medicine.type || 'Tablet',
      stockQuantity: medicine.stockQuantity || 0,
      price: medicine.price || 0,
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      deleteMedicine.mutate(id);
    }
  };

  const columns = [
    {
      header: 'Name',
      accessorKey: 'name',
    },
    {
      header: 'Type',
      accessorKey: 'type',
      cell: ({ getValue }) => (
        <span className="badge bg-info">{getValue()}</span>
      ),
    },
    {
      header: 'Stock',
      accessorKey: 'stockQuantity',
      cell: ({ getValue }) => (
        <span className={`badge bg-${getValue() > 10 ? 'success' : getValue() > 0 ? 'warning' : 'danger'}`}>
          {getValue()} units
        </span>
      ),
    },
    {
      header: 'Price',
      accessorKey: 'price',
      cell: ({ getValue }) => `₹${getValue?.()?.toFixed(2) || '0.00'}`,
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="action-buttons">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => handleEdit(row.original)}
          >
            <i className="bi bi-pencil"></i>
          </button>
          <button
            className="btn btn-sm btn-outline-danger ms-1"
            onClick={() => handleDelete(row.original.id)}
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      ),
    },
  ];

  const lowStockCount = medicines.filter(m => m.stockQuantity < 10).length;

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-capsule me-2"></i>Medicine Inventory</h4>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-circle me-2"></i>Add Medicine
        </button>
      </div>

      <div className="dashboard-row mb-4">
        <div className="stats-card">
          <div className="stats-icon primary">
            <i className="bi bi-capsule"></i>
          </div>
          <div className="stats-content">
            <h6>Total Medicines</h6>
            <h3>{medicines.length}</h3>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-icon warning">
            <i className="bi bi-exclamation-triangle"></i>
          </div>
          <div className="stats-content">
            <h6>Low Stock</h6>
            <h3>{lowStockCount}</h3>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-icon success">
            <i className="bi bi-check-circle"></i>
          </div>
          <div className="stats-content">
            <h6>In Stock</h6>
            <h3>{medicines.length - lowStockCount}</h3>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <DataTable columns={columns} data={medicines} />
      )}

      <Modal show={showModal} onHide={() => { setShowModal(false); formik.resetForm(); setSelectedMedicine(null); }}>
        <Modal.Header closeButton>
          <Modal.Title>{selectedMedicine ? 'Edit Medicine' : 'Add New Medicine'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={formik.handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                required
                placeholder="Enter medicine name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Type *</Form.Label>
              <Form.Select
                name="type"
                value={formik.values.type}
                onChange={formik.handleChange}
                required
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
                <option value="Injection">Injection</option>
                <option value="Cream">Cream</option>
                <option value="Ointment">Ointment</option>
                <option value="Drops">Drops</option>
                <option value="Inhaler">Inhaler</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Stock Quantity *</Form.Label>
              <Form.Control
                type="number"
                name="stockQuantity"
                value={formik.values.stockQuantity}
                onChange={formik.handleChange}
                required
                min="0"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Price (₹) *</Form.Label>
              <Form.Control
                type="number"
                name="price"
                value={formik.values.price}
                onChange={formik.handleChange}
                required
                step="0.01"
                min="0"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => { setShowModal(false); formik.resetForm(); setSelectedMedicine(null); }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={formik.isSubmitting}>
              {selectedMedicine ? 'Update' : 'Add'} Medicine
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default MedicineInventory;
