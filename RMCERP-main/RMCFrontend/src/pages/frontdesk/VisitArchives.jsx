import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { visitService } from '../../services';
import { format, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns';

const VisitArchives = () => {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  
  const [filters, setFilters] = useState({
    startDate: todayStr,
    endDate: todayStr,
    type: '',
    q: '',
  });

  const { data: allVisits = [], isLoading, refetch } = useQuery({
    queryKey: ['visits'],
    queryFn: async () => {
      const response = await visitService.getAll();
      return response.data;
    },
  });

  const filteredVisits = useMemo(() => {
    return allVisits.filter(visit => {
      // 1. Date Filter
      if (filters.startDate || filters.endDate) {
        const visitDate = parseISO(visit.visitDateTime);
        const start = filters.startDate ? startOfDay(new Date(filters.startDate)) : new Date(0);
        const end = filters.endDate ? endOfDay(new Date(filters.endDate)) : new Date(8640000000000000);
        
        if (!isWithinInterval(visitDate, { start, end })) return false;
      }

      // 2. Type Filter
      if (filters.type && visit.visitType !== filters.type) {
        return false;
      }

      // 3. Text Search Filter
      if (filters.q) {
        const search = filters.q.toLowerCase();
        const patient = visit.patient || {};
        const matchesUhid = patient.uhid?.toLowerCase().includes(search);
        const matchesName = patient.fullName?.toLowerCase().includes(search);
        const matchesPhone = patient.phone?.includes(search);
        
        if (!matchesUhid && !matchesName && !matchesPhone) return false;
      }

      return true;
    });
  }, [allVisits, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      type: '',
      q: '',
    });
  };

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4><i className="bi bi-archive me-2"></i>Visit Archives</h4>
        <div className="d-flex gap-2">
          { (filters.startDate || filters.endDate || filters.type || filters.q) && (
            <button className="btn btn-outline-secondary btn-sm" onClick={handleClearFilters}>
              <i className="bi bi-x-circle me-1"></i>Clear Filters
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => refetch()}>
            <i className="bi bi-arrow-clockwise me-1"></i>Refresh
          </button>
        </div>
      </div>

      <div className="filter-section">
        <div className="row">
          <div className="col-md-3 mb-3">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="col-md-3 mb-3">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-control"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="col-md-2 mb-3">
            <label className="form-label">Visit Type</label>
            <select
              className="form-select"
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="OPD">OPD</option>
              <option value="Admission">Admission</option>
            </select>
          </div>

          <div className="col-md-4 mb-3">
            <label className="form-label">Search</label>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                name="q"
                value={filters.q}
                onChange={handleFilterChange}
                placeholder="UHID, Name, Phone"
              />
              <span className="input-group-text"><i className="bi bi-search"></i></span>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <i className="bi bi-list-ul me-2"></i>
            Visit Records {filteredVisits.length > 0 && `(${filteredVisits.length})`}
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Date/Time</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age/Sex</th>
                    <th>Type</th>
                    <th>Ward/Bed</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Token/IP</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVisits.map((v) => (
                    <tr key={v.id}>
                      <td>
                        {v.visitDateTime 
                          ? format(parseISO(v.visitDateTime), 'dd-MM-yyyy HH:mm')
                          : 'N/A'}
                      </td>
                      <td><strong>{v.patient?.uhid || 'N/A'}</strong></td>
                      <td>{v.patient?.fullName || 'N/A'}</td>
                      <td>
                        {v.patient?.age ? `${v.patient.age} yrs` : 'N/A'} / {v.patient?.gender || 'N/A'}
                      </td>
                      <td>
                        <span className={`badge bg-${v.visitType === 'Admission' ? 'warning' : 'primary'}`}>
                          {v.visitType}
                        </span>
                      </td>
                      <td>
                        {v.visitType === 'Admission' ? (
                          <div className="small">
                            <strong>{v.ward || 'N/A'}</strong><br/>
                            Bed: {v.bedNumber || 'N/A'}
                          </div>
                        ) : '—'}
                      </td>
                      <td>{v.department || 'N/A'}</td>
                      <td>{v.doctor || 'N/A'}
                        {v.roomNumber && (
                          <div className="small text-muted">
                            Room: {v.roomNumber} {v.block ? `(${v.block})` : ''}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {v.visitType === 'Admission' ? `IP-${String(v.id).padStart(5, '0')}` : `OPD-${String(v.id).padStart(4, '0')}`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!isLoading && filteredVisits.length === 0 && (
        <div className="empty-state">
          <i className="bi bi-archive"></i>
          <h5>No visit records found</h5>
          <p className="text-muted">Try adjusting your filter criteria</p>
        </div>
      )}
    </div>
  );
};

export default VisitArchives;
