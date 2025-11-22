import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx';
import "../shared/Dashboard.css"; // Import the shared dashboard CSS

const StaffDashboard = () => {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState(""); // Search term for filtering grievances
  const [selectedTypeId, setSelectedTypeId] = useState(""); // Selected grievance type ID for filtering
  const [grievanceTypes, setGrievanceTypes] = useState([]); // Available grievance types for filter dropdown
  const navigate = useNavigate();

  // Function to download a single grievance as Excel
  const downloadSingleGrievance = (grievance) => {
    const data = [{
      "ID": grievance.id,
      "Title": grievance.title,
      "Description": grievance.description,
      "Grievance Type": grievance.grievance_type_name || grievance.grievance_type || "N/A",
      "Priority": grievance.priority,
      "Status": grievance.status,
      "Created At": new Date(grievance.created_at).toLocaleString(),
      "Student Name": grievance.student_name || "N/A",
      "Student Email": grievance.student_email || "N/A"
    }];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Grievance Details");
    
    // Buffer to store the exported data
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // Create download link
    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `grievance_${grievance.id}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Function to download all filtered grievances as Excel
  const downloadFilteredGrievances = () => {
    if (filteredGrievances.length === 0) {
      alert("No grievances to download");
      return;
    }

    const data = filteredGrievances.map(grievance => ({
      "ID": grievance.id,
      "Title": grievance.title,
      "Description": grievance.description,
      "Grievance Type": grievance.grievance_type_name || grievance.grievance_type || "N/A",
      "Priority": grievance.priority,
      "Status": grievance.status,
      "Created At": new Date(grievance.created_at).toLocaleString(),
      "Student Name": grievance.student_name || "N/A",
      "Student Email": grievance.student_email || "N/A"
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Filtered Grievances");
    
    // Buffer to store the exported data
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // Create download link
    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `filtered_grievances_${new Date().toISOString().slice(0, 10)}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter grievances based on search term - Moved to the top to avoid conditional hook calls
  const filteredGrievances = useMemo(() => {
    if (!searchTerm) return grievances;
    
    const term = searchTerm.toLowerCase();
    return grievances.filter(grievance => 
      grievance.title?.toLowerCase().includes(term) ||
      grievance.description?.toLowerCase().includes(term) ||
      grievance.student_name?.toLowerCase().includes(term) ||
      grievance.grievance_type?.toLowerCase().includes(term) ||
      grievance.status?.toLowerCase().includes(term) ||
      grievance.priority?.toLowerCase().includes(term)
    );
  }, [grievances, searchTerm]);

  const intervalRef = useRef(null);

  const fetchGrievances = useCallback(async (setInitial = false) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token found. Please log in.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/getgrives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          staffId: JSON.parse(atob(token.split(".")[1])).uid,
        }),
      });

      if (!response.ok) throw new Error("Could not fetch grievances");

      const data = await response.json();
      // Sort: High priority first, then Pending, then newest
      const priorityRank = { High: 0, Medium: 1, Low: 2 };
      const statusRank = { "Pending": 0, "In Progress": 1, "Resolved": 2, "Closed": 3 };
      const sorted = [...data.grievances].sort((a, b) => {
        const pr = (priorityRank[a.priority] ?? 3) - (priorityRank[b.priority] ?? 3);
        if (pr !== 0) return pr;
        const sr = (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9);
        if (sr !== 0) return sr;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      setGrievances(sorted);
    } catch (error) {
      setError("Could not fetch grievances");
    } finally {
      if (setInitial) setLoading(false);
    }
  }, []);

  // moved below after fetchByType declaration

  // Fetch grievance types for filter
  useEffect(() => {
    const loadTypes = async () => {
      try {
        const resp = await fetch("http://localhost:5000/api/fetchgrievancetypes");
        if (!resp.ok) throw new Error("Failed to load types");
        const data = await resp.json();
        const arr = Array.isArray(data) ? data : (Array.isArray(data.result) ? data.result : []);
        setGrievanceTypes(arr);
      } catch (e) {
        console.error(e);
      }
    };
    loadTypes();
  }, []);

  // Fetch by selected type immediately
  const fetchByType = useCallback(async (typeId) => {
    if (!typeId) {
      return fetchGrievances(false);
    }
    try {
      const params = new URLSearchParams();
      params.append('type', typeId);
      const url = `http://localhost:5000/api/getGrievancesByTypes?${params.toString()}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error("Failed to fetch by type");
      const rows = await resp.json();
      const arr = Array.isArray(rows) ? rows : (Array.isArray(rows.grievances) ? rows.grievances : rows.result || []);
      const normalized = arr.map(r => ({
        id: r.id,
        title: r.title,
        description: r.description,
        priority: r.priority,
        priority_set_by: r.priority_set_by,
        status: r.status,
        created_at: r.created_at,
        grievance_type_name: r.grievance_type_name || r.grievance_type || r.type || "",
        student_name: r.student_name,
        student_email: r.email || r.student_email,
      }));
      setGrievances(normalized);
    } catch (e) {
      console.error(e);
      setError("Could not fetch grievances");
    }
  }, [fetchGrievances]);

  useEffect(() => {
    // initial fetch respects selection
    if (selectedTypeId) {
      fetchByType(selectedTypeId);
    } else {
      fetchGrievances(true);
    }
    // poll every 2s for near-instant updates; respect selection
    intervalRef.current = setInterval(() => {
      if (selectedTypeId) {
        fetchByType(selectedTypeId);
      } else {
        fetchGrievances(false);
      }
    }, 2000);
    return () => intervalRef.current && clearInterval(intervalRef.current);
  }, [fetchGrievances, fetchByType, selectedTypeId]);

  const handleViewDetails = (id) => {
    navigate(`/GrivResolve/${id}`); // Navigates to GrivResolve with the grievance ID
  };

  if (loading) return (
    <div className="dashboard-container">
      <div className="dashboard-content d-flex justify-content-center align-items-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <div className="mt-2">Loading your grievances...</div>
        </div>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="dashboard-container">
      <div className="dashboard-content d-flex justify-content-center align-items-center">
        <div className="alert alert-danger" style={{ borderRadius: '8px' }}>
          {error}
        </div>
      </div>
    </div>
  );

  const handleLogout=()=>{
    navigate("/");
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-card">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2>📋 Your Grievances</h2>
              <p>Manage and respond to student grievances</p>
            </div>
            
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center">
                <label className="me-2 fw-semibold">
                  🔍 Search:
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search grievances..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ minWidth: '250px' }}
                />
              </div>
              
              <button 
                className="dashboard-btn"
                onClick={handleLogout}
              >
                🔒 Log Out
              </button>
            </div>
          </div>
        </div>
       
        <div className="dashboard-card">
          <div className="d-flex justify-content-between align-items-end">
            <div>
              <h2>📋 Assigned Grievances</h2>
              <div className="d-flex align-items-center gap-2 mt-3">
                <label className="me-2" style={{ fontWeight: '500', color: '#333' }}>Filter by Type:</label>
                <select
                  className="form-select"
                  style={{ 
                    width: "260px",
                    borderRadius: '8px',
                    padding: '8px 12px',
                    border: '2px solid #e3e6f0'
                  }}
                  value={selectedTypeId}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSelectedTypeId(v);
                    fetchByType(v);
                  }}
                >
                  <option value="">Assigned Type (default)</option>
                  <option value="ALL">All Types</option>
                  {(Array.isArray(grievanceTypes) ? grievanceTypes : []).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="ms-auto d-flex gap-2">
              <button 
                className="dashboard-btn" 
                onClick={() => (selectedTypeId ? fetchByType(selectedTypeId) : fetchGrievances(false))}
                style={{
                  padding: '10px 20px'
                }}
              >
                🔄 Refresh
              </button>
              <button 
                className="dashboard-btn" 
                onClick={downloadFilteredGrievances}
                style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #28a745 0%, #218838 100%)'
                }}
              >
                📥 Download All
              </button>
            </div>
          </div>
        </div>
        
        <div className="dashboard-card">
          {grievances.length > 0 ? (
            <div className="dashboard-table">
              <table className="table table-hover" style={{ marginBottom: 0 }}>
                <thead className="dashboard-table-header">
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGrievances.length > 0 ? (
                    filteredGrievances.map((grievance) => (
                      <tr key={grievance.id} className="dashboard-table-row">
                        <td style={{ fontWeight: '500' }}>{grievance.id}</td>
                        <td style={{ fontWeight: '500', color: '#6f42c1' }}>{grievance.title}</td>
                        <td>
                          <span className={`badge ${String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' ? 'bg-danger' : String(grievance.priority).toLowerCase()==='high' ? 'bg-warning' : String(grievance.priority).toLowerCase()==='medium' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                            {String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' ? 'Priority' : grievance.priority}
                          </span>
                          {String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' && (
                            <span className="badge bg-dark ms-2">by Admin</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${
                            String(grievance.status).toLowerCase() === 'resolved' ? 'bg-success' :
                            String(grievance.status).toLowerCase() === 'in progress' ? 'bg-primary' :
                            String(grievance.status).toLowerCase() === 'pending' ? 'bg-warning text-dark' :
                            'bg-secondary'
                          }`}>
                            {grievance.status}
                          </span>
                        </td>
                        <td>{new Date(grievance.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="dashboard-btn"
                              onClick={() => handleViewDetails(grievance.id)}
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.9rem'
                              }}
                            >
                              👁️ View Details
                            </button>
                            <button
                              className="dashboard-btn"
                              onClick={() => downloadSingleGrievance(grievance)}
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.9rem',
                                background: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)'
                              }}
                            >
                              📥 Download
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-3">
                        <h4>📭 No grievances found</h4>
                        <p>There are currently no grievances assigned to you.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <h4>📭 No grievances found</h4>
              <p>There are currently no grievances assigned to you.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;