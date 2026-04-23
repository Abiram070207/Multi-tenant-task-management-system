import { useState, useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { patientService } from '../../services';
import { useNavigate } from 'react-router-dom';
import { debounce } from 'lodash';

const PatientSearch = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const { data: searchResultsData = [], refetch } = useQuery({
    queryKey: ['patientSearch', searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return [];
      const response = await patientService.searchRealtime(searchQuery);
      return response.data;
    },
    enabled: searchQuery.length >= 2,
  });

  const debouncedSearch = useCallback(
    debounce((query) => {
      setSearchQuery(query);
    }, 300),
    []
  );

  const handleSearch = (e) => {
    const query = e.target.value;
    if (query.length >= 2) {
      debouncedSearch(query);
    } else {
      setSearchResults([]);
    }
  };

  useEffect(() => {
    if (searchResultsData) {
      setSearchResults(searchResultsData);
    }
  }, [searchResultsData]);

  const handleSelectPatient = (patient) => {
    navigate('/frontdesk/visit-marking', { 
      state: { 
        uhid: patient.uhid,
        patient: patient
      } 
    });
  };

  return (
    <div>
      <div className="page-header">
        <h4><i className="bi bi-search me-2"></i>Patient Search</h4>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <div className="search-box" style={{ maxWidth: '500px' }}>
            <i className="bi bi-search"></i>
            <input
              type="text"
              className="form-control form-control-lg"
              placeholder="Search by UHID, Name, or Phone..."
              onChange={handleSearch}
              autoFocus
            />
          </div>
          <p className="text-muted small mt-2 mb-0">
            <i className="bi bi-info-circle me-1"></i>
            Enter at least 2 characters to search
          </p>
        </div>
      </div>

      {searchResults.length > 0 && (
        <div className="card">
          <div className="card-header">
            <i className="bi bi-list-ul me-2"></i>
            Search Results ({searchResults.length})
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age/Sex</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((patient) => (
                    <tr key={patient.uhid}>
                      <td>
                        <strong>{patient.uhid}</strong>
                      </td>
                      <td>{patient.fullName}</td>
                      <td>
                        {patient.age ? `${patient.age} yrs` : 'N/A'} / {patient.gender || 'N/A'}
                      </td>
                      <td>{patient.phone || 'N/A'}</td>
                      <td>
                        <span className={`badge bg-${
                          patient.admissionStatus === 'ADMITTED' ? 'warning' :
                          patient.admissionStatus === 'DISCHARGED' ? 'secondary' : 'success'
                        }`}>
                          {patient.admissionStatus || 'OP'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleSelectPatient(patient)}
                        >
                          <i className="bi bi-arrow-right me-1"></i>
                          Mark Visit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {searchQuery.length >= 2 && searchResults.length === 0 && (
        <div className="empty-state">
          <i className="bi bi-inbox"></i>
          <h5>No patients found</h5>
          <p className="text-muted">Try searching with different criteria</p>
        </div>
      )}
    </div>
  );
};

export default PatientSearch;
