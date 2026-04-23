import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services';
import DataTable from '../../components/DataTable';
import { Modal, Button, Form } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';

const UserManagement = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await userService.getAll();
      return response.data;
    },
  });

  const createUser = useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('User created successfully');
      setShowModal(false);
      resetForm();
    },
    onError: () => toast.error('Failed to create user'),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, user }) => userService.update(id, user),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('User updated successfully');
      setShowModal(false);
      resetForm();
    },
    onError: () => toast.error('Failed to update user'),
  });

  const deleteUser = useMutation({
    mutationFn: (id) => userService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('User deleted successfully');
    },
    onError: () => toast.error('Failed to delete user'),
  });

  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
      fullName: '',
      role: 'FRONTDESK',
      active: true,
      department: '',
      roomNumber: '',
      block: '',
    },
    onSubmit: (values) => {
      // Clean up doctor-specific fields if not a doctor
      const submissionValues = { ...values };
      if (values.role !== 'DOCTOR') {
        submissionValues.department = '';
        submissionValues.roomNumber = '';
        submissionValues.block = '';
      }

      if (selectedUser) {
        updateUser.mutate({ id: selectedUser.id, user: submissionValues });
      } else {
        createUser.mutate(submissionValues);
      }
    },
  });

  const resetForm = () => {
    formik.resetForm();
    setSelectedUser(null);
    setShowPassword(false);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    formik.setValues({
      username: user.username || '',
      password: '',
      fullName: user.fullName || '',
      role: user.role || 'FRONTDESK',
      active: user.active ?? true,
      department: user.department || '',
      roomNumber: user.roomNumber || '',
      block: user.block || '',
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser.mutate(id);
    }
  };

  const columns = [
    {
      header: 'Username',
      accessorKey: 'username',
    },
    {
      header: 'Full Name',
      accessorKey: 'fullName',
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: ({ getValue }) => (
        <span className={`badge bg-${getRoleBadge(getValue())}`}>
          {getValue()}
        </span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'active',
      cell: ({ getValue }) => (
        <span className={`badge bg-${getValue() ? 'success' : 'secondary'}`}>
          {getValue() ? 'Active' : 'Inactive'}
        </span>
      ),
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

  const getRoleBadge = (role) => {
    const badges = {
      ADMIN: 'danger',
      FRONTDESK: 'primary',
      DOCTOR: 'success',
      BILLING: 'warning',
      PHARMACY: 'info',
    };
    return badges[role] || 'secondary';
  };

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-people me-2"></i>User Management</h4>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-circle me-2"></i>Add User
        </button>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <DataTable columns={columns} data={users} />
      )}

      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }}>
        <Modal.Header closeButton>
          <Modal.Title>{selectedUser ? 'Edit User' : 'Add New User'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={formik.handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Username *</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formik.values.username}
                onChange={formik.handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Full Name *</Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                value={formik.values.fullName}
                onChange={formik.handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password {!selectedUser && '*'}</Form.Label>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                required={!selectedUser}
              />
              <Form.Check
                type="checkbox"
                label="Show Password"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="mt-2"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role *</Form.Label>
              <Form.Select
                name="role"
                value={formik.values.role}
                onChange={formik.handleChange}
                required
              >
                <option value="ADMIN">ADMIN</option>
                <option value="FRONTDESK">FRONTDESK</option>
                <option value="DOCTOR">DOCTOR</option>
                <option value="BILLING">BILLING</option>
                <option value="PHARMACY">PHARMACY</option>
                <option value="LAB">LAB</option>
              </Form.Select>
            </Form.Group>

            {formik.values.role === 'DOCTOR' && (
              <div className="card bg-light p-3 mb-3 border-0 shadow-sm">
                <h6 className="mb-3 text-primary d-flex align-items-center">
                  <i className="bi bi-person-badge me-2"></i> Doctor Assignment
                </h6>
                <div className="row g-2">
                  <div className="col-12">
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-bold">Department</Form.Label>
                      <Form.Control
                        size="sm"
                        type="text"
                        name="department"
                        placeholder="e.g., Cardiology"
                        value={formik.values.department}
                        onChange={formik.handleChange}
                      />
                    </Form.Group>
                  </div>
                  <div className="col-md-6">
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-bold">Room Number</Form.Label>
                      <Form.Control
                        size="sm"
                        type="text"
                        name="roomNumber"
                        placeholder="e.g., 101"
                        value={formik.values.roomNumber}
                        onChange={formik.handleChange}
                      />
                    </Form.Group>
                  </div>
                  <div className="col-md-6">
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-bold">Block</Form.Label>
                      <Form.Control
                        size="sm"
                        type="text"
                        name="block"
                        placeholder="e.g., A-Block"
                        value={formik.values.block}
                        onChange={formik.handleChange}
                      />
                    </Form.Group>
                  </div>
                </div>
              </div>
            )}

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="active"
                label="Active User"
                checked={formik.values.active}
                onChange={formik.handleChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={formik.isSubmitting}>
              {selectedUser ? 'Update' : 'Create'} User
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
