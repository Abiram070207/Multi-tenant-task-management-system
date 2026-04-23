import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labTestAdminService } from '../../services';
import { Modal, Button, Form, Table } from 'react-bootstrap';
import toast from 'react-hot-toast';

const LabTestManagement = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);

  const { data: labTests = [], isLoading } = useQuery({
    queryKey: ['adminLabTests'],
    queryFn: async () => {
      const response = await labTestAdminService.getAll();
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: labTestAdminService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminLabTests']);
      setShowModal(false);
      toast.success('Lab test added successfully');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => labTestAdminService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminLabTests']);
      setShowModal(false);
      toast.success('Lab test updated successfully');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: labTestAdminService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminLabTests']);
      toast.success('Lab test deleted');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      price: parseFloat(formData.get('price')),
      category: formData.get('category'),
    };

    if (selectedTest) {
      updateMutation.mutate({ id: selectedTest.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (test) => {
    setSelectedTest(test);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this test?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-clipboard-data me-2"></i>Lab Test Catalog</h4>
        <Button variant="primary" onClick={() => { setSelectedTest(null); setShowModal(true); }}>
          <i className="bi bi-plus-circle me-2"></i>Add New Test
        </Button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <Table hover responsive className="mb-0">
            <thead className="bg-light">
              <tr>
                <th>Test Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {labTests.map((test) => (
                <tr key={test.id}>
                  <td className="fw-semibold">{test.name}</td>
                  <td><span className="badge bg-secondary bg-opacity-10 text-secondary">{test.category}</span></td>
                  <td>{test.price.toFixed(2)}</td>
                  <td className="text-end">
                    <Button variant="link" className="text-primary me-2" onClick={() => handleEdit(test)}>
                      <i className="bi bi-pencil"></i>
                    </Button>
                    <Button variant="link" className="text-danger" onClick={() => handleDelete(test.id)}>
                      <i className="bi bi-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
              {labTests.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">No tests defined in catalog.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{selectedTest ? 'Edit Lab Test' : 'Add New Lab Test'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Test Name</Form.Label>
              <Form.Control name="name" defaultValue={selectedTest?.name} required placeholder="e.g., CBC, MRI Brain" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select name="category" defaultValue={selectedTest?.category || 'Blood'}>
                <option value="Blood">Blood</option>
                <option value="Urine">Urine</option>
                <option value="Radiology">Radiology</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Pathology">Pathology</option>
                <option value="Other">Other</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price (₹)</Form.Label>
              <Form.Control type="number" step="0.01" name="price" defaultValue={selectedTest?.price} required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {selectedTest ? 'Update Test' : 'Save Test'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default LabTestManagement;
