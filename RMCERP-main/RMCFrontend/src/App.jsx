import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

// Admin
import UserManagement from './pages/admin/UserManagement';
import WardManagement from './pages/admin/WardManagement';
import LabTestManagement from './pages/admin/LabTestManagement';
import MedicineManagement from './pages/admin/MedicineManagement';

// Front Desk
import PatientRegistration from './pages/frontdesk/PatientRegistration';
import PatientSearch from './pages/frontdesk/PatientSearch';
import VisitMarking from './pages/frontdesk/VisitMarking';
import VisitArchives from './pages/frontdesk/VisitArchives';
import AdmittedPatients from './pages/frontdesk/AdmittedPatients';

// Doctor
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import Consultation from './pages/doctor/Consultation';
import PatientHistory from './pages/doctor/PatientHistory';

// Billing
import BillingDashboard from './pages/billing/BillingDashboard';
import CreateBill from './pages/billing/CreateBill';

// Pharmacy
import MedicineInventory from './pages/pharmacy/MedicineInventory';
import PendingPrescriptions from './pages/pharmacy/PendingPrescriptions';

// Laboratory
import LabDashboard from './pages/laboratory/LabDashboard';
import PendingTests from './pages/laboratory/PendingTests';
import CompletedTests from './pages/laboratory/CompletedTests';

// Discharge
import DischargeSummary from './pages/discharge/DischargeSummary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Role-based Dashboard Redirect
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleRoutes = {
    ADMIN: '/admin/users',
    FRONTDESK: '/frontdesk/patient-search',
    DOCTOR: '/doctor/dashboard',
    BILLING: '/billing/dashboard',
    PHARMACY: '/pharmacy/medicines',
  };

  return <Navigate to={roleRoutes[user.role] || '/dashboard'} replace />;
};

function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<DashboardRedirect />} />
          <Route path="dashboard" element={<Dashboard />} />
          
          {/* Admin Routes */}
          <Route path="admin/users" element={
            <ProtectedRoute roles={['ADMIN']}><UserManagement /></ProtectedRoute>
          } />
          <Route path="admin/wards" element={
            <ProtectedRoute roles={['ADMIN']}><WardManagement /></ProtectedRoute>
          } />
          <Route path="admin/lab-tests" element={
            <ProtectedRoute roles={['ADMIN']}><LabTestManagement /></ProtectedRoute>
          } />
          <Route path="admin/medicines" element={
            <ProtectedRoute roles={['ADMIN']}><MedicineManagement /></ProtectedRoute>
          } />
          
          {/* Front Desk Routes */}
          <Route path="frontdesk/patient-registration" element={
            <ProtectedRoute roles={['FRONTDESK', 'ADMIN']}><PatientRegistration /></ProtectedRoute>
          } />
          <Route path="frontdesk/patient-search" element={
            <ProtectedRoute roles={['FRONTDESK', 'ADMIN', 'DOCTOR']}><PatientSearch /></ProtectedRoute>
          } />
          <Route path="frontdesk/visit-marking" element={
            <ProtectedRoute roles={['FRONTDESK']}><VisitMarking /></ProtectedRoute>
          } />
          <Route path="frontdesk/archives" element={
            <ProtectedRoute roles={['FRONTDESK', 'ADMIN']}><VisitArchives /></ProtectedRoute>
          } />
          <Route path="frontdesk/admitted" element={
            <ProtectedRoute roles={['FRONTDESK', 'ADMIN']}><AdmittedPatients /></ProtectedRoute>
          } />
          
          {/* Doctor Routes */}
          <Route path="doctor/dashboard" element={
            <ProtectedRoute roles={['DOCTOR']}><DoctorDashboard /></ProtectedRoute>
          } />
          <Route path="doctor/consultation" element={
            <ProtectedRoute roles={['DOCTOR']}><Consultation /></ProtectedRoute>
          } />
          <Route path="doctor/patient-history/:uhid" element={
            <ProtectedRoute roles={['DOCTOR']}><PatientHistory /></ProtectedRoute>
          } />
          
          {/* Billing Routes */}
          <Route path="billing/dashboard" element={
            <ProtectedRoute roles={['BILLING']}><BillingDashboard /></ProtectedRoute>
          } />
          <Route path="billing/create" element={
            <ProtectedRoute roles={['BILLING']}><CreateBill /></ProtectedRoute>
          } />
          
          {/* Pharmacy Routes */}
          <Route path="pharmacy/medicines" element={
            <ProtectedRoute roles={['PHARMACY', 'DOCTOR']}><MedicineInventory /></ProtectedRoute>
          } />
          <Route path="pharmacy/prescriptions" element={
            <ProtectedRoute roles={['PHARMACY']}><PendingPrescriptions /></ProtectedRoute>
          } />
          
          {/* Laboratory Routes */}
          <Route path="lab/dashboard" element={
            <ProtectedRoute roles={['LAB', 'ADMIN']}><LabDashboard /></ProtectedRoute>
          } />
          
          {/* Discharge Routes */}
          <Route path="discharge/summary" element={
            <ProtectedRoute roles={['FRONTDESK', 'ADMIN', 'DOCTOR']}><DischargeSummary /></ProtectedRoute>
          } />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '8px',
              background: '#333',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#198754',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#dc3545',
                secondary: '#fff',
              },
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
