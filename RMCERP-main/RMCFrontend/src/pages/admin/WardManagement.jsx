import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wardService } from '../../services';
import { Modal, Button, Form, Card, Row, Col, ListGroup, Badge } from 'react-bootstrap';
import toast from 'react-hot-toast';

const WardManagement = () => {
  const queryClient = useQueryClient();
  const [showWardModal, setShowWardModal] = useState(false);
  const [selectedWard, setSelectedWard] = useState(null);
  const [showBedModal, setShowBedModal] = useState(false);
  const [selectedWardForBed, setSelectedWardForBed] = useState(null);

  const { data: wards = [], isLoading } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const response = await wardService.getAll();
      return response.data;
    },
  });

  const createWardMutation = useMutation({
    mutationFn: wardService.createWard,
    onSuccess: () => {
      queryClient.invalidateQueries(['wards']);
      setShowWardModal(false);
      toast.success('Ward created successfully');
    },
  });

  const updateWardMutation = useMutation({
    mutationFn: ({ id, ward }) => wardService.updateWard(id, ward),
    onSuccess: () => {
      queryClient.invalidateQueries(['wards']);
      setShowWardModal(false);
      toast.success('Ward updated successfully');
    },
  });

  const deleteWardMutation = useMutation({
    mutationFn: wardService.deleteWard,
    onSuccess: () => {
      queryClient.invalidateQueries(['wards']);
      toast.success('Ward deleted successfully');
    },
  });

  const addBedMutation = useMutation({
    mutationFn: ({ wardId, bed }) => wardService.addBed(wardId, bed),
    onSuccess: () => {
      queryClient.invalidateQueries(['wards']);
      setShowBedModal(false);
      toast.success('Bed added successfully');
    },
  });

  const deleteBedMutation = useMutation({
    mutationFn: wardService.deleteBed,
    onSuccess: () => {
      queryClient.invalidateQueries(['wards']);
      toast.success('Bed deleted successfully');
    },
  });

  const handleWardSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const wardData = {
      name: formData.get('name'),
      category: formData.get('category'),
    };

    if (selectedWard) {
      updateWardMutation.mutate({ id: selectedWard.id, ward: wardData });
    } else {
      createWardMutation.mutate(wardData);
    }
  };

  const handleBedSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const bedData = {
      bedNumber: formData.get('bedNumber'),
      available: true,
    };
    addBedMutation.mutate({ wardId: selectedWardForBed.id, bed: bedData });
  };

  if (isLoading) return <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-hospital me-2"></i>Ward & Bed Management</h4>
        <Button variant="primary" onClick={() => { setSelectedWard(null); setShowWardModal(true); }}>
          <i className="bi bi-plus-circle me-2"></i>Add New Ward
        </Button>
      </div>

      <Row>
        {wards.map((ward) => (
          <Col md={6} lg={4} key={ward.id} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Header className="bg-white d-flex justify-content-between align-items-center py-3">
                <div>
                  <h5 className="mb-0">{ward.name}</h5>
                  <Badge bg="info" className="mt-1">{ward.category}</Badge>
                </div>
                <div className="btn-group">
                  <Button variant="link" className="text-primary p-0 me-2" onClick={() => { setSelectedWard(ward); setShowWardModal(true); }}>
                    <i className="bi bi-pencil"></i>
                  </Button>
                  <Button variant="link" className="text-danger p-0" onClick={() => { if(window.confirm('Delete ward?')) deleteWardMutation.mutate(ward.id); }}>
                    <i className="bi bi-trash"></i>
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between mb-3 small">
                  <span>Total Beds: <strong>{ward.totalBeds}</strong></span>
                  <span className="text-success">Available: <strong>{ward.availableBeds}</strong></span>
                </div>
                
                <h6 className="border-bottom pb-2 mb-2">Beds</h6>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {/* Since ward object from getAll might not have full bed list details, 
                      this is a placeholder for a more detailed view if needed */}
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="w-100 border-dashed"
                    onClick={() => { setSelectedWardForBed(ward); setShowBedModal(true); }}
                  >
                    <i className="bi bi-plus me-1"></i>Add Bed
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Ward Modal */}
      <Modal show={showWardModal} onHide={() => setShowWardModal(false)}>
        <Form onSubmit={handleWardSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{selectedWard ? 'Edit Ward' : 'Add New Ward'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Ward Name</Form.Label>
              <Form.Control 
                name="name" 
                defaultValue={selectedWard?.name} 
                placeholder="e.g., General Ward A" 
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select name="category" defaultValue={selectedWard?.category || 'General'}>
                <option value="General">General</option>
                <option value="Semi-Private">Semi-Private</option>
                <option value="Private">Private</option>
                <option value="Critical Care">Critical Care</option>
                <option value="Specialty">Specialty</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowWardModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save Ward</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Bed Modal */}
      <Modal show={showBedModal} onHide={() => setShowBedModal(false)}>
        <Form onSubmit={handleBedSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>Add Bed to {selectedWardForBed?.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Bed Number / ID</Form.Label>
              <Form.Control 
                name="bedNumber" 
                placeholder="e.g., G-11" 
                required 
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowBedModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Add Bed</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default WardManagement;
