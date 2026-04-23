import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { visitService, userService } from '../services';
import { format, parseISO, isSameDay, startOfDay } from 'date-fns';

const MedicalPattern = () => (
  <svg className="position-absolute end-0 bottom-0 opacity-05" width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M100 0V200M0 100H200" stroke="currentColor" strokeWidth="2" strokeDasharray="10 10"/>
    <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5"/>
  </svg>
);

const StatsCard = ({ title, value, icon, color }) => (
  <div className={`stats-card border-0 shadow-sm h-100 card-hover-up`}>
    <div className={`stats-icon ${color} mb-0`}>
      <i className={`bi ${icon}`}></i>
    </div>
    <div className="stats-content">
      <h6>{title}</h6>
      <h3>{value}</h3>
    </div>
    <div className={`text-${color} opacity-05 position-absolute end-0 bottom-0 p-3`}>
       <i className={`bi ${icon} display-1`}></i>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();

  const { data: allVisitsRaw = [] } = useQuery({
    queryKey: ['allVisits'],
    queryFn: async () => {
      const response = await visitService.getAll();
      return response.data;
    },
  });

  const allVisits = Array.isArray(allVisitsRaw) ? allVisitsRaw : [];

  const { data: doctorsRaw = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => {
      const response = await userService.getDoctors();
      return response.data;
    },
  });

  const doctors = Array.isArray(doctorsRaw) ? doctorsRaw : [];

  const stats = {
    todayVisits: allVisits.filter(v => {
      if (!v.visitDateTime) return false;
      try {
        const visitDate = parseISO(v.visitDateTime);
        return isSameDay(startOfDay(visitDate), startOfDay(new Date()));
      } catch (e) { return false; }
    }).length,
    activeAdmissions: allVisits.filter(v => v.visitType === 'Admission').length,
    totalDoctors: doctors.length,
    pendingReports: 12 // Mock data for infographic feel
  };

  const getQuickLinks = () => {
    const links = [];
    switch (user?.role) {
      case 'ADMIN':
        links.push(
          { title: 'User Management', icon: 'bi-people', color: 'primary', path: '/admin/users', desc: 'Manage staff accounts and roles' },
          { title: 'Ward Setup', icon: 'bi-hospital', color: 'success', path: '/admin/wards', desc: 'Configure hospital wards and beds' },
          { title: 'Inventory', icon: 'bi-boxes', color: 'info', path: '/admin/medicines', desc: 'Track medicine stock and pricing' },
          { title: 'Analytics', icon: 'bi-graph-up', color: 'danger', path: '/frontdesk/archives', desc: 'View historical visit data' },
        );
        break;
      case 'FRONTDESK':
        links.push(
          { title: 'Register Patient', icon: 'bi-person-plus', color: 'success', path: '/frontdesk/patient-registration', desc: 'Onboard new patients' },
          { title: 'New Visit', icon: 'bi-calendar-plus', color: 'primary', path: '/frontdesk/visit-marking', desc: 'Schedule appointments/admissions' },
          { title: 'In-Patients', icon: 'bi-bed', color: 'warning', path: '/frontdesk/admitted', desc: 'Manage admitted patient records' },
          { title: 'Visit Logs', icon: 'bi-journal-text', color: 'info', path: '/frontdesk/archives', desc: 'Search past patient visits' },
        );
        break;
      case 'DOCTOR':
        links.push(
          { title: 'OPD Queue', icon: 'bi-people', color: 'primary', path: '/doctor/dashboard', desc: 'View your patients for today' },
          { title: 'Patient Search', icon: 'bi-search', color: 'success', path: '/frontdesk/patient-search', desc: 'Access medical histories' },
          { title: 'Medicines', icon: 'bi-capsule', color: 'warning', path: '/pharmacy/medicines', desc: 'Check available drugs' },
        );
        break;
      case 'BILLING':
        links.push(
          { title: 'Generate Bill', icon: 'bi-cash-stack', color: 'success', path: '/billing/create', desc: 'Create invoices for services' },
          { title: 'Payments', icon: 'bi-receipt', color: 'primary', path: '/billing/dashboard', desc: 'Track pending and paid bills' },
          { title: 'Settlements', icon: 'bi-check-circle', color: 'warning', path: '/billing/dashboard', desc: 'Finalize discharge payments' },
        );
        break;
      default:
        links.push({ title: 'Home', icon: 'bi-house', color: 'primary', path: '/dashboard', desc: 'Return to overview' });
    }
    return links;
  };

  const quickLinks = getQuickLinks();

  return (
    <div className="animate-fade-in">
      <div className="page-header d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h2 className="fw-bold text-dark mb-1">Hello, {user?.name.split(' ')[0]}!</h2>
          <p className="text-muted mb-0">
            <i className="bi bi-calendar3 me-2"></i>
            {format(new Date(), 'EEEE, do MMMM yyyy')}
          </p>
        </div>
        <div className="d-none d-md-block text-end">
           {user?.tenantLogo ? (
             <img src={user.tenantLogo} alt="Tenant Logo" style={{ maxHeight: '50px' }} className="mb-1" />
           ) : (
             <i className="bi bi-hospital text-primary fs-2 mb-1"></i>
           )}
           <div className="small text-muted fw-semibold">{user?.tenantName || 'HOSPITAL ERP PORTAL'}</div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="dashboard-row mb-5">
        <StatsCard title="Today's Total Visits" value={stats.todayVisits} icon="bi-calendar-check" color="primary" />
        <StatsCard title="Active Admissions" value={stats.activeAdmissions} icon="bi-hospital" color="warning" />
        <StatsCard title="Available Doctors" value={stats.totalDoctors} icon="bi-people" color="info" />
        <StatsCard title="Pending Reports" value={stats.pendingReports} icon="bi-clipboard-pulse" color="danger" />
      </div>

      <div className="row g-4 mb-5">
        <div className="col-12">
          <h5 className="fw-bold mb-4 d-flex align-items-center">
            <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-3 me-3">
               <i className="bi bi-lightning-charge-fill"></i>
            </span>
            Quick Actions
          </h5>
          <div className="row g-3">
            {quickLinks.map((link, index) => (
              <div className="col-md-4 col-lg-3" key={index}>
                <Link to={link.path} className="text-decoration-none">
                  <div className="card h-100 quick-link-card border-0 shadow-sm p-3">
                    <div className="d-flex flex-column align-items-center text-center">
                      <div className={`stats-icon ${link.color} mb-3`}>
                        <i className={`bi ${link.icon}`}></i>
                      </div>
                      <div>
                        <h6 className="fw-bold text-dark mb-1">{link.title}</h6>
                        <p className="text-muted small mb-0">{link.desc}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
