import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicineService } from '../../services';
import { Modal, Button, Form, Table, Badge } from 'react-bootstrap';
import toast from 'react-hot-toast';

const MedicineManagement = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: medicines = [], isLoading } = useQuery({
    queryKey: ['adminMedicines', searchQuery],
    queryFn: async () => {
      const response = searchQuery 
        ? await medicineService.search(searchQuery)
        : await medicineService.getAll();
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: medicineService.add,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminMedicines']);
      setShowModal(false);
      toast.success('Medicine added successfully');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => medicineService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminMedicines']);
      setShowModal(false);
      toast.success('Medicine updated successfully');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: medicineService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminMedicines']);
      toast.success('Medicine deleted');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      type: formData.get('type'),
      stockQuantity: parseInt(formData.get('stockQuantity')),
      price: parseFloat(formData.get('price')),
    };

    if (selectedMedicine) {
      updateMutation.mutate({ id: selectedMedicine.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (medicine) => {
    setSelectedMedicine(medicine);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this medicine?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading && !searchQuery) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-capsule me-2"></i>Medicine Inventory</h4>
        <Button variant="primary" onClick={() => { setSelectedMedicine(null); setShowModal(true); }}>
          <i className="bi bi-plus-circle me-2"></i>Add Medicine
        </Button>
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <div className="input-group" style={{ maxWidth: '400px' }}>
            <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
            <input 
              type="text" 
              className="form-control border-start-0 shadow-none" 
              placeholder="Search medicines..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <Table hover responsive className="mb-0">
            <thead className="bg-light">
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Stock</th>
                <th>Price (₹)</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td className="fw-semibold">{m.name}</td>
                  <td>{m.type}</td>
                  <td>
                    <Badge bg={m.stockQuantity > 50 ? 'success' : 'danger'}>
                      {m.stockQuantity}
                    </Badge>
                  </td>
                  <td>{m.price.toFixed(2)}</td>
                  <td className="text-end">
                    <Button variant="link" className="text-primary me-2" onClick={() => handleEdit(m)}>
                      <i className="bi bi-pencil"></i>
                    </Button>
                    <Button variant="link" className="text-danger" onClick={() => handleDelete(m.id)}>
                      <i className="bi bi-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
              {medicines.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">No medicines found.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{selectedMedicine ? 'Edit Medicine' : 'Add New Medicine'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine Name</Form.Label>
              <Form.Control name="name" defaultValue={selectedMedicine?.name} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select name="type" defaultValue={selectedMedicine?.type || 'Tablet'}>
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
                <option value="Injection">Injection</option>
                <option value="Ointment">Ointment</option>
                <option value="Drops">Drops</option>
              </Form.Select>
            </Form.Group>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control type="number" name="stockQuantity" defaultValue={selectedMedicine?.stockQuantity || 0} required />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control type="number" step="0.01" name="price" defaultValue={selectedMedicine?.price || 0} required />
                </Form.Group>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">
              {selectedMedicine ? 'Update Medicine' : 'Save Medicine'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default MedicineManagement;
