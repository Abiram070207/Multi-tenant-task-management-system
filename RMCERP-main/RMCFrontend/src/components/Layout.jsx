import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    const items = [];

    if (hasRole(['ADMIN', 'FRONTDESK'])) {
      items.push({
        category: 'Front Desk',
        items: [
          { path: '/frontdesk/patient-registration', label: 'Patient Registration', icon: 'bi-person-plus' },
          { path: '/frontdesk/patient-search', label: 'Patient Search', icon: 'bi-search' },
          { path: '/frontdesk/visit-marking', label: 'Visit Marking', icon: 'bi-calendar-check' },
          { path: '/frontdesk/archives', label: 'Visit Archives', icon: 'bi-archive' },
          { path: '/frontdesk/admitted', label: 'Admitted Patients', icon: 'bi-hospital' },
        ]
      });
    }

    if (hasRole('DOCTOR')) {
      items.push({
        category: 'Doctor',
        items: [
          { path: '/doctor/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
          { path: '/doctor/consultation', label: 'Consultation', icon: 'bi-stethoscope' },
          { path: '/pharmacy/medicines', label: 'Medicines', icon: 'bi-capsule' },
        ]
      });
    }

    if (hasRole(['BILLING', 'ADMIN'])) {
      items.push({
        category: 'Billing',
        items: [
          { path: '/billing/dashboard', label: 'Billing Dashboard', icon: 'bi-cash-stack' },
          { path: '/billing/create', label: 'Create Bill', icon: 'bi-file-earmark-plus' },
        ]
      });
    }

    if (hasRole(['LAB', 'ADMIN'])) {
      items.push({
        category: 'Laboratory',
        items: [
          { path: '/lab/dashboard', label: 'Lab Dashboard', icon: 'bi-clipboard-data' },
        ]
      });
    }

    if (hasRole('PHARMACY')) {
      items.push({
        category: 'Pharmacy',
        items: [
          { path: '/pharmacy/medicines', label: 'Medicine Inventory', icon: 'bi-capsule' },
          { path: '/pharmacy/prescriptions', label: 'Prescriptions', icon: 'bi-file-earmark-medical' },
        ]
      });
    }

    if (hasRole('ADMIN')) {
      items.push({
        category: 'Administration',
        items: [
          { path: '/admin/users', label: 'User Management', icon: 'bi-people' },
          { path: '/admin/wards', label: 'Ward Management', icon: 'bi-hospital' },
          { path: '/admin/lab-tests', label: 'Lab Test Catalog', icon: 'bi-clipboard-data' },
          { path: '/admin/medicines', label: 'Medicine Inventory', icon: 'bi-capsule' },
          { path: '/discharge/summary', label: 'Discharge Summary', icon: 'bi-file-earmark-pdf' },
        ]
      });
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <div className="app-wrapper">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'show' : ''}`}>
        <div className="sidebar-header text-center">
          {user?.tenantLogo ? (
            <img src={user.tenantLogo} alt="Logo" className="img-fluid mb-2" style={{ maxHeight: '80px' }} />
          ) : (
            <div className="mb-2">
              <i className="bi bi-hospital text-white" style={{ fontSize: '2.5rem' }}></i>
            </div>
          )}
          <h5 className="mb-0 text-white truncate-text px-2" title={user?.tenantName}>
            {user?.tenantName || 'Hospital ERP'}
          </h5>
          <p className="mb-0 small text-white-50">SaaS Management</p>
        </div>

        <nav className="sidebar-menu">
          <Link to="/dashboard" className={`sidebar-menu-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
            <i className="bi bi-house-door"></i>
            <span className="sidebar-menu-label">Dashboard</span>
          </Link>

          {menuItems.map((section, idx) => (
            <div key={idx}>
              <div className="sidebar-divider"></div>
              <div className="sidebar-section-title">{section.category}</div>
              {section.items.map((item) => (
                <div className="sidebar-menu-item" key={item.path}>
                  <Link
                    to={item.path}
                    className={`sidebar-menu-link ${location.pathname === item.path ? 'active' : ''}`}
                  >
                    <i className={`bi ${item.icon}`}></i>
                    <span className="sidebar-menu-label">{item.label}</span>
                  </Link>
                </div>
              ))}
            </div>
          ))}

          <div className="sidebar-divider"></div>
          
          <button className="sidebar-menu-link w-100 border-0 bg-transparent text-white-50" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span className="sidebar-menu-label">Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button
              className="btn btn-link d-md-none"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <i className="bi bi-list fs-3"></i>
            </button>
            <h1 className="header-title">
              {location.pathname === '/' || location.pathname === '/dashboard' 
                ? 'Dashboard' 
                : location.pathname.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </h1>
          </div>

          <div className="header-right">
            <div className="user-info">
              <div className="user-avatar text-white" style={{ background: 'var(--primary-color)' }}>
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="user-details">
                <span className="user-name">{user?.name}</span>
                <span className="user-role">{user?.role}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
