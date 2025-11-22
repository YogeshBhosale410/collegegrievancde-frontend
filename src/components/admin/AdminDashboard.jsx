import React, { useEffect, useState, useMemo, Fragment } from "react";
import * as XLSX from 'xlsx';
import "../shared/Dashboard.css"; // Import the shared dashboard CSS
import "./MobileAdmin.css"; // Import mobile-specific CSS
import Navbar from "../shared/Navbar";
import Sidebar from "./Sidebar";
import MobileAdminDashboard from "./MobileAdminDashboard";

const AdminDashboard = ({ role }) => {
  const [grievances, setGrievances] = useState([]);
  const [pending, setPending] = useState([]);
  const [inProgress, setInProgress] = useState([]);
  const [solved, setSolved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState("all"); // all | 30
  const [selectedFilter, setSelectedFilter] = useState("all"); // all | pending | inprogress | resolved
  const [showMessages, setShowMessages] = useState({});
  const [expandedGrievance, setExpandedGrievance] = useState(null);
  const [messageCounts, setMessageCounts] = useState({}); // Track message counts for each grievance
  const [searchTerm, setSearchTerm] = useState(""); // Search term for filtering grievances
  const [sidebarOpen, setSidebarOpen] = useState(false); // For mobile sidebar toggle
  const [mobileView, setMobileView] = useState(false); // For mobile view detection

  // Detect mobile view
  useEffect(() => {
    const checkMobile = () => {
      setMobileView(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const toggleMessages = async (grievanceId) => {
    // If messages are already loaded, just toggle visibility
    if (showMessages[grievanceId]) {
      setShowMessages(prev => ({ ...prev, [grievanceId]: false }));
      return;
    }
    
    // Load conversation if not already loaded
    try {
      const response = await fetch(
        `http://localhost:5000/api/grievances/${grievanceId}/conversation`
      );
      
      if (!response.ok) {
        // Fallback to old messages endpoint if conversation endpoint is not available
        const fallbackResponse = await fetch(
          `http://localhost:5000/api/grievances/${grievanceId}/messages`
        );
        
        if (!fallbackResponse.ok) throw new Error("Failed to fetch messages");
        
        const data = await fallbackResponse.json();
        if (data.success) {
          // Update grievances with messages
          const updater = (arr) => arr.map(item => 
            item.id === grievanceId ? { ...item, messages: data.messages } : item
          );
          setPending(prev => updater(prev));
          setInProgress(prev => updater(prev));
          setSolved(prev => updater(prev));
          setShowMessages(prev => ({ ...prev, [grievanceId]: true }));
        }
        return;
      }
      
      const data = await response.json();
      if (data.success) {
        // Update grievances with conversation
        const updater = (arr) => arr.map(item => 
          item.id === grievanceId ? { ...item, messages: data.messages } : item
        );
        setPending(prev => updater(prev));
        setInProgress(prev => updater(prev));
        setSolved(prev => updater(prev));
        setShowMessages(prev => ({ ...prev, [grievanceId]: true }));
      }
    } catch (error) {
      console.error("Error fetching conversation:", error);
      // Try fallback
      try {
        const fallbackResponse = await fetch(
          `http://localhost:5000/api/grievances/${grievanceId}/messages`
        );
        
        if (fallbackResponse.ok) {
          const data = await fallbackResponse.json();
          if (data.success) {
            // Update grievances with messages
            const updater = (arr) => arr.map(item => 
              item.id === grievanceId ? { ...item, messages: data.messages } : item
            );
            setPending(prev => updater(prev));
            setInProgress(prev => updater(prev));
            setSolved(prev => updater(prev));
            setShowMessages(prev => ({ ...prev, [grievanceId]: true }));
          }
        }
      } catch (fallbackError) {
        console.error("Error fetching fallback messages:", fallbackError);
        alert("Failed to fetch conversation! The system may still be setting up.");
      }
    }
  };

  const toggleGrievanceDetails = (grievance) => {
    if (expandedGrievance && expandedGrievance.id === grievance.id) {
      setExpandedGrievance(null);
    } else {
      setExpandedGrievance(grievance);
    }
  };

  const handleSetPriority = async (grievanceId) => {
    try {
      // Send request to set priority to High
      const response = await fetch(`http://localhost:5000/api/grievances/${grievanceId}/priority`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priority: 'High',
          priority_set_by: 'Admin'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to set priority');
      }

      const data = await response.json();
      
      // Update the grievances state with the new priority
      setGrievances(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      
      // Also update the filtered lists
      setPending(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      setInProgress(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      setSolved(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      
      alert('Priority updated successfully!');
    } catch (error) {
      console.error('Error setting priority:', error);
      alert('Failed to set priority: ' + error.message);
    }
  };

  const handleRemovePriority = async (grievanceId) => {
    // Add confirmation dialog
    const confirmRemove = window.confirm("Are you sure you want to remove the priority for this grievance? This will revert it to the student's original priority setting.");
    if (!confirmRemove) {
      return;
    }
    
    try {
      // Send request to remove priority
      const response = await fetch(`http://localhost:5000/api/grievances/${grievanceId}/priority/remove`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to remove priority');
      }

      const data = await response.json();
      
      // Update the grievances state with the new priority
      setGrievances(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      
      // Also update the filtered lists
      setPending(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      setInProgress(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      setSolved(prev => prev.map(g => 
        g.id === grievanceId 
          ? { ...g, priority: data.priority, priority_set_by: data.priority_set_by } 
          : g
      ));
      
      alert('Priority removed successfully!');
    } catch (error) {
      console.error('Error removing priority:', error);
      alert('Failed to remove priority: ' + error.message);
    }
  };

  useEffect(() => {
    const fetchGrievances = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/fetchFeedback");
        if (!response.ok) {
          throw new Error("Failed to fetch grievances");
        }
        const data = await response.json();

        if (Array.isArray(data)) {
          setGrievances(data);
          setError(null);
        } else if (Array.isArray(data?.grievances)) {
          setGrievances(data.grievances);
          setError(null);
        } else {
          setError("Unexpected response format");
        }
      } catch (error) {
        console.error("Error fetching grievances:", error);
        setError("Could not fetch grievances");
      } finally {
        setLoading(false);
      }
    };

    fetchGrievances();
  }, [role]);

  // Fetch message counts for all grievances
  useEffect(() => {
    const fetchMessageCounts = async () => {
      if (grievances.length === 0) return;
      
      try {
        // Create an array of promises to fetch message counts for all grievances
        const messageCountPromises = grievances.map(async (grievance) => {
          try {
            const response = await fetch(`http://localhost:5000/api/grievances/${grievance.id}/messages`);
            if (response.ok) {
              const data = await response.json();
              if (data.success) {
                return { id: grievance.id, count: data.messages.length };
              }
            }
            return { id: grievance.id, count: 0 };
          } catch (error) {
            console.error(`Error fetching message count for grievance ${grievance.id}:`, error);
            return { id: grievance.id, count: 0 };
          }
        });
        
        // Wait for all promises to resolve
        const messageCountsArray = await Promise.all(messageCountPromises);
        
        // Convert to an object for easy lookup
        const messageCountsObj = messageCountsArray.reduce((acc, { id, count }) => {
          acc[id] = count;
          return acc;
        }, {});
        
        setMessageCounts(messageCountsObj);
      } catch (error) {
        console.error("Error fetching message counts:", error);
      }
    };

    fetchMessageCounts();
  }, [grievances]);

  // Derive filtered grievances and buckets based on time range
  useEffect(() => {
    const now = new Date();
    const fromDate = new Date(now);
    fromDate.setDate(now.getDate() - 30);

    const withinRange = (g) => {
      if (timeRange !== "30") return true;
      const ts = g.created_at || g.createdAt || g.date || g.created_on;
      if (!ts) return true; // if no timestamp, include to avoid hiding data
      const d = new Date(ts);
      return !isNaN(d) && d >= fromDate;
    };

    const filtered = grievances.filter(withinRange);

    const status = (s) => String(s || "").toLowerCase();
    setPending(filtered.filter((g) => status(g.status) === "pending"));
    setInProgress(
      filtered.filter((g) => {
        const s = status(g.status);
        return s === "in progress" || s === "in-progress" || s === "inprogress";
      })
    );
    setSolved(
      filtered.filter((g) => {
        const s = status(g.status);
        return s === "resolved" || s === "solved" || s === "closed";
      })
    );
  }, [grievances, timeRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    const allGrievances = [...pending, ...inProgress, ...solved];
    
    // Count by priority
    const priorityCounts = {
      high: allGrievances.filter(g => g.priority?.toLowerCase() === 'high').length,
      medium: allGrievances.filter(g => g.priority?.toLowerCase() === 'medium').length,
      low: allGrievances.filter(g => g.priority?.toLowerCase() === 'low').length
    };
    
    // Count by type
    const typeCounts = allGrievances.reduce((acc, g) => {
      const type = g.grievance_type_name || 'Unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});
    
    // Count by priority setter
    const prioritySetterCounts = {
      admin: allGrievances.filter(g => g.priority_set_by === 'admin').length,
      student: allGrievances.filter(g => g.priority_set_by === 'student' || !g.priority_set_by).length
    };
    
    return {
      total: allGrievances.length,
      pending: pending.length,
      inProgress: inProgress.length,
      resolved: solved.length,
      priorityCounts,
      typeCounts,
      prioritySetterCounts
    };
  }, [pending, inProgress, solved]);

  // Derived filtered list for table
  const filteredList = useMemo(() => {
    // Start with the base list based on selected filter
    const base = selectedFilter === "pending"
      ? pending
      : selectedFilter === "inprogress"
      ? inProgress
      : selectedFilter === "resolved"
      ? solved
      : [...pending, ...inProgress, ...solved];
    
    // Apply search filter if there's a search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return base.filter(grievance => 
        grievance.title?.toLowerCase().includes(term) ||
        grievance.description?.toLowerCase().includes(term) ||
        grievance.student_name?.toLowerCase().includes(term) ||
        grievance.grievance_type_name?.toLowerCase().includes(term) ||
        grievance.status?.toLowerCase().includes(term) ||
        grievance.priority?.toLowerCase().includes(term)
      );
    }
    
    return base;
  }, [selectedFilter, pending, inProgress, solved, searchTerm]);

  // Function to download a single grievance as Excel
  const downloadSingleGrievance = (grievance) => {
    const data = [{
      "ID": grievance.id,
      "Title": grievance.title,
      "Description": grievance.description,
      "Grievance Type": grievance.grievance_type_name || grievance.grievance_type || "N/A",
      "Priority": grievance.priority,
      "Priority Set By": grievance.priority_set_by,
      "Status": grievance.status,
      "Created At": new Date(grievance.created_at).toLocaleString(),
      "Resolved At": grievance.resolved_at ? new Date(grievance.resolved_at).toLocaleString() : "N/A",
      "Student Name": grievance.student_name || "N/A",
      "Student Email": grievance.student_email || "N/A",
      "Class": grievance.class_name || "N/A"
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
    if (filteredList.length === 0) {
      alert("No grievances to download");
      return;
    }

    const data = filteredList.map(grievance => ({
      "ID": grievance.id,
      "Title": grievance.title,
      "Description": grievance.description,
      "Grievance Type": grievance.grievance_type_name || grievance.grievance_type || "N/A",
      "Priority": grievance.priority,
      "Priority Set By": grievance.priority_set_by,
      "Status": grievance.status,
      "Created At": new Date(grievance.created_at).toLocaleString(),
      "Resolved At": grievance.resolved_at ? new Date(grievance.resolved_at).toLocaleString() : "N/A",
      "Student Name": grievance.student_name || "N/A",
      "Student Email": grievance.student_email || "N/A",
      "Class": grievance.class_name || "N/A"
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

  return (
    <div className="dashboard-container">
      <Navbar role={role} />
      <div className="d-flex" style={{ flex: 1, overflow: 'hidden' }}>
        {/* Desktop Sidebar - toggled */}
        <button
          className="sidebar-toggle desktop d-none d-md-block"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <div className={`desktop-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <Sidebar />
        </div>

        {/* Mobile Sidebar - shown only on mobile when toggled */}
        <div className={`sidebar-mobile ${sidebarOpen ? 'show' : ''}`}>
          <div className="sidebar-content">
            <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>×</button>
            <Sidebar />
          </div>
        </div>

        {/* Main Content */}
        <div className={`dashboard-content ${sidebarOpen ? 'sidebar-open' : ''}`} style={{ width: '100%', overflowY: 'auto' }}>
          {/* Mobile header with menu button */}
          <div className="d-md-none mb-3">
            <button 
              className="dashboard-btn"
              onClick={() => setSidebarOpen(true)}
              style={{ width: '100%', marginBottom: '15px' }}
            >
              ☰ Menu
            </button>
          </div>


          {/* Use mobile dashboard on small screens, desktop on larger screens */}
          <div className="d-none d-md-block">
            {/* Desktop version - existing code */}
            <div className="dashboard-card">
              <div className="dashboard-card-header">
                <h1>Admin Dashboard</h1>
              </div>
            </div>

            {loading ? (
              <div className="text-center">Loading...</div>
            ) : error ? (
              <div className="text-danger text-center">{error}</div>
            ) : (
              <>
                {/* Filters */}
                <div className="dashboard-card">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div className="d-flex align-items-center flex-wrap">
                      <label className="me-2 fw-semibold">
                        📅 Time Range:
                      </label>
                      <select
                        className="form-select w-auto"
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        aria-label="Select time range"
                      >
                        <option value="all">All Time</option>
                        <option value="30">Last 30 Days</option>
                      </select>
                    </div>
                  
                    <div className="d-flex align-items-center flex-wrap">
                      <label className="me-2 fw-semibold">
                        🔍 Search:
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search grievances..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ minWidth: '150px' }}
                        autoComplete="off"
                        aria-label="Search grievances"
                      />
                      <button 
                        className="dashboard-btn ms-2"
                        onClick={downloadFilteredGrievances}
                        style={{
                          padding: '8px 16px',
                          background: 'linear-gradient(135deg, #28a745 0%, #218838 100%)'
                        }}
                      >
                        📥 Download All
                      </button>
                    </div>
                  </div>
                </div>
              
                {/* Statistics Cards Bar */}
                <div className="row mb-4">
                  <div className="col-md-3 col-6 mb-3" onClick={() => setSelectedFilter('all')} style={{ cursor: 'pointer' }}>
                    <div className={`card text-white shadow ${selectedFilter==='all' ? 'border border-3 border-dark' : ''}`} style={{ 
                      borderRadius: '15px', 
                      background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
                      boxShadow: '0 6px 20px rgba(67, 206, 162, 0.3)'
                    }}>
                      <div className="card-body text-center py-3">
                        <h2 className="card-title mb-1" style={{ fontSize: "1.8rem", fontWeight: "800" }}>
                          {stats.total}
                        </h2>
                        <p className="card-text mb-0" style={{ fontSize: "0.9rem", fontWeight: "600" }}>
                          📊 Total Grievances
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3" onClick={() => setSelectedFilter('pending')} style={{ cursor: 'pointer' }}>
                    <div className={`card text-white shadow ${selectedFilter==='pending' ? 'border border-3 border-dark' : ''}`} style={{ 
                      borderRadius: '15px', 
                      background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                      boxShadow: '0 6px 20px rgba(255, 154, 158, 0.3)'
                    }}>
                      <div className="card-body text-center py-3">
                        <h2 className="card-title mb-1" style={{ fontSize: "1.8rem", fontWeight: "800" }}>
                          {stats.pending}
                        </h2>
                        <p className="card-text mb-0" style={{ fontSize: "0.9rem", fontWeight: "600" }}>
                          ⏳ Pending
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3" onClick={() => setSelectedFilter('inprogress')} style={{ cursor: 'pointer' }}>
                    <div className={`card text-white shadow ${selectedFilter==='inprogress' ? 'border border-3 border-dark' : ''}`} style={{ 
                      borderRadius: '15px', 
                      background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                      boxShadow: '0 6px 20px rgba(168, 237, 234, 0.3)'
                    }}>
                      <div className="card-body text-center py-3">
                        <h2 className="card-title mb-1" style={{ fontSize: "1.8rem", fontWeight: "800", color: '#333' }}>
                          {stats.inProgress}
                        </h2>
                        <p className="card-text mb-0" style={{ fontSize: "0.9rem", fontWeight: "600", color: '#333' }}>
                          🔄 In Progress
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3" onClick={() => setSelectedFilter('resolved')} style={{ cursor: 'pointer' }}>
                    <div className={`card text-white shadow ${selectedFilter==='resolved' ? 'border border-3 border-dark' : ''}`} style={{ 
                      borderRadius: '15px', 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.3)'
                    }}>
                      <div className="card-body text-center py-3">
                        <h2 className="card-title mb-1" style={{ fontSize: "1.8rem", fontWeight: "800" }}>
                          {stats.resolved}
                        </h2>
                        <p className="card-text mb-0" style={{ fontSize: "0.9rem", fontWeight: "600" }}>
                          ✅ Resolved/Closed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              
                {/* Additional Statistics */}
                <div className="row mb-4">
                  <div className="col-md-4 col-12 mb-3">
                    <div className="card shadow" style={{ 
                      borderRadius: '15px', 
                      border: '1px solid #e3e6f0',
                      height: '100%'
                    }}>
                      <div className="card-body">
                        <h5 className="card-title" style={{ fontWeight: "700", color: '#4e73df' }}>
                          🔥 Priority Distribution
                        </h5>
                        <div className="d-flex justify-content-between mt-3">
                          <div className="text-center">
                            <div className="fw-bold" style={{ fontSize: "1.2rem", color: '#e74a3b' }}>{stats.priorityCounts.high}</div>
                            <div className="small">High</div>
                          </div>
                          <div className="text-center">
                            <div className="fw-bold" style={{ fontSize: "1.2rem", color: '#f6c23e' }}>{stats.priorityCounts.medium}</div>
                            <div className="small">Medium</div>
                          </div>
                          <div className="text-center">
                            <div className="fw-bold" style={{ fontSize: "1.2rem", color: '#1cc88a' }}>{stats.priorityCounts.low}</div>
                            <div className="small">Low</div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="d-flex justify-content-between small mb-1">
                            <span>High Priority</span>
                            <span>{stats.priorityCounts.high > 0 ? Math.round((stats.priorityCounts.high / stats.total) * 100) : 0}%</span>
                          </div>
                          <div className="progress" style={{ height: '8px' }}>
                            <div 
                              className="progress-bar" 
                              role="progressbar" 
                              style={{ 
                                width: `${stats.priorityCounts.high > 0 ? (stats.priorityCounts.high / stats.total) * 100 : 0}%`, 
                                backgroundColor: '#e74a3b' 
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                
                  <div className="col-md-4 col-12 mb-3">
                    <div className="card shadow" style={{ 
                      borderRadius: '15px', 
                      border: '1px solid #e3e6f0',
                      height: '100%'
                    }}>
                      <div className="card-body">
                        <h5 className="card-title" style={{ fontWeight: "700", color: '#4e73df' }}>
                          👤 Priority Setter
                        </h5>
                        <div className="d-flex justify-content-between mt-3">
                          <div className="text-center">
                            <div className="fw-bold" style={{ fontSize: "1.2rem", color: '#4e73df' }}>{stats.prioritySetterCounts.admin}</div>
                            <div className="small">By Admin</div>
                          </div>
                          <div className="text-center">
                            <div className="fw-bold" style={{ fontSize: "1.2rem", color: '#36b9cc' }}>{stats.prioritySetterCounts.student}</div>
                            <div className="small">By Student</div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="d-flex justify-content-between small mb-1">
                            <span>Admin Set</span>
                            <span>{stats.prioritySetterCounts.admin > 0 ? Math.round((stats.prioritySetterCounts.admin / stats.total) * 100) : 0}%</span>
                          </div>
                          <div className="progress" style={{ height: '8px' }}>
                            <div 
                              className="progress-bar" 
                              role="progressbar" 
                              style={{ 
                                width: `${stats.prioritySetterCounts.admin > 0 ? (stats.prioritySetterCounts.admin / stats.total) * 100 : 0}%`, 
                                backgroundColor: '#4e73df' 
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-4 col-12 mb-3">
                    <div className="card shadow" style={{ 
                      borderRadius: '15px', 
                      border: '1px solid #e3e6f0',
                      height: '100%'
                    }}>
                      <div className="card-body">
                        <h5 className="card-title" style={{ fontWeight: "700", color: '#4e73df' }}>
                          📁 Grievance Types
                        </h5>
                        <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                          {Object.entries(stats.typeCounts).map(([type, count]) => (
                            <div key={type} className="d-flex justify-content-between small mb-1">
                              <span>{type}</span>
                              <span>{count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              
                {/* Filtered Grievances List */}
                <div className="dashboard-card">
                  <div className="dashboard-table">
                    <table className="table table-hover" style={{ marginBottom: 0 }}>
                      <thead className="dashboard-table-header">
                        <tr>
                          <th>Title</th>
                          <th className="d-none d-md-table-cell">Type</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th className="d-none d-md-table-cell">Created At</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredList.length > 0 ? (
                          filteredList.map((g) => (
                            <Fragment key={g.id}>
                              <tr className="dashboard-table-row" onClick={() => toggleGrievanceDetails(g)} style={{ cursor: 'pointer' }}>
                                <td style={{ fontWeight: '500' }}>{g.title}</td>
                                <td className="d-none d-md-table-cell">{g.grievance_type_name || 'N/A'}</td>
                                <td>
                                  <span className={`badge ${
                                    g.priority?.toLowerCase() === 'high' && g.priority_set_by === 'admin' ? 'bg-danger' :
                                    g.priority?.toLowerCase() === 'high' ? 'bg-warning text-dark' :
                                    g.priority?.toLowerCase() === 'medium' ? 'bg-success' :
                                    g.priority?.toLowerCase() === 'low' ? 'bg-secondary' :
                                    'bg-secondary'
                                  }`}>
                                    {g.priority || 'N/A'}
                                  </span>
                                  {g.priority_set_by === 'admin' && (
                                    <span className="badge bg-dark ms-1 d-none d-md-inline">Admin</span>
                                  )}
                                </td>
                                <td>
                                  <span className={`badge ${
                                    g.status?.toLowerCase() === 'resolved' || g.status?.toLowerCase() === 'solved' || g.status?.toLowerCase() === 'closed' ? 'bg-success' :
                                    g.status?.toLowerCase() === 'in progress' || g.status?.toLowerCase() === 'in-progress' ? 'bg-primary' :
                                    g.status?.toLowerCase() === 'pending' ? 'bg-warning text-dark' :
                                    'bg-secondary'
                                  }`}>
                                    {g.status}
                                  </span>
                                </td>
                                <td className="d-none d-md-table-cell">{new Date(g.created_at).toLocaleDateString()}</td>
                                <td>
                                  <div className="d-flex flex-wrap gap-1">
                                    <button
                                      className="dashboard-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleGrievanceDetails(g);
                                      }}
                                      style={{
                                        padding: '4px 8px',
                                        fontSize: '0.8rem'
                                      }}
                                    >
                                      {expandedGrievance?.id === g.id ? '▲ Hide' : '▼ View'}
                                    </button>
                                    <button
                                      className="dashboard-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        downloadSingleGrievance(g);
                                      }}
                                      style={{
                                        padding: '4px 8px',
                                        fontSize: '0.8rem',
                                        background: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)'
                                      }}
                                    >
                                      📥
                                    </button>
                                    {messageCounts[g.id] > 0 && (
                                      <button
                                        className="dashboard-btn"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleMessages(g.id);
                                        }}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.8rem'
                                        }}
                                      >
                                        {showMessages[g.id] ? '👁️' : '✉️'} ({messageCounts[g.id]})
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                              {expandedGrievance?.id === g.id && (
                                <tr>
                                  <td colSpan="6" style={{ padding: 0 }}>
                                    <div style={{
                                      border: '3px solid #4e73df',
                                      borderRadius: '15px',
                                      padding: '15px',
                                      backgroundColor: 'white',
                                      margin: '10px',
                                      boxShadow: '0 8px 30px rgba(78, 115, 223, 0.2)',
                                      position: 'relative'
                                    }}>
                                      <button
                                        className="btn-close"
                                        onClick={() => setExpandedGrievance(null)}
                                        style={{
                                          position: 'absolute',
                                          top: '10px',
                                          right: '10px',
                                          backgroundColor: '#e74a3b',
                                          borderRadius: '50%',
                                          width: '25px',
                                          height: '25px',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          color: 'white',
                                          fontSize: '16px',
                                          fontWeight: 'bold',
                                          border: 'none',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        ×
                                      </button>
                                      <h4 style={{
                                        color: '#4e73df',
                                        borderBottom: '3px solid #4e73df',
                                        paddingBottom: '8px',
                                        marginBottom: '15px',
                                        fontWeight: '700',
                                        fontSize: '1.2rem'
                                      }}>
                                        📋 Grievance Details
                                      </h4>
                                      <div className="row">
                                        <div className="col-md-6 col-12 mb-3">
                                          <div style={{
                                            padding: '10px',
                                            borderLeft: '5px solid #4e73df',
                                            backgroundColor: '#f8f9ff',
                                            borderRadius: '8px',
                                            marginBottom: '10px'
                                          }}>
                                            <h6 style={{ color: '#4e73df', fontWeight: '600' }}>Title</h6>
                                            <p style={{ fontSize: '1rem', fontWeight: '500' }}>{g.title}</p>
                                          </div>
                                          <div style={{
                                            padding: '10px',
                                            borderLeft: '5px solid #1cc88a',
                                            backgroundColor: '#f0fdf4',
                                            borderRadius: '8px',
                                            marginBottom: '10px'
                                          }}>
                                            <h6 style={{ color: '#1cc88a', fontWeight: '600' }}>Description</h6>
                                            <p style={{ fontSize: '0.9rem' }}>{g.description}</p>
                                          </div>
                                        </div>
                                        <div className="col-md-6 col-12">
                                          <div style={{
                                            padding: '10px',
                                            borderLeft: '5px solid #fdb813',
                                            backgroundColor: '#fff8e1',
                                            borderRadius: '8px',
                                            marginBottom: '10px'
                                          }}>
                                            <h6 style={{ color: '#fdb813', fontWeight: '600' }}>Type</h6>
                                            <p style={{ fontSize: '0.9rem' }}>{g.grievance_type_name || 'N/A'}</p>
                                          </div>
                                          <div style={{
                                            padding: '10px',
                                            borderLeft: '5px solid #6f42c1',
                                            backgroundColor: '#f5f0ff',
                                            borderRadius: '8px',
                                            marginBottom: '10px'
                                          }}>
                                            <h6 style={{ color: '#6f42c1', fontWeight: '600' }}>Priority</h6>
                                            <p style={{ fontSize: '0.9rem' }}>
                                              <span className={`badge ${
                                                g.priority?.toLowerCase() === 'high' && g.priority_set_by === 'admin' ? 'bg-danger' :
                                                g.priority?.toLowerCase() === 'high' ? 'bg-warning text-dark' :
                                                g.priority?.toLowerCase() === 'medium' ? 'bg-success' :
                                                g.priority?.toLowerCase() === 'low' ? 'bg-secondary' :
                                                'bg-secondary'
                                              }`}>
                                                {g.priority || 'N/A'}
                                              </span>
                                              {g.priority_set_by === 'admin' && (
                                                <span className="badge bg-dark ms-2 d-none d-md-inline">Set by Admin</span>
                                              )}
                                            </p>
                                          </div>
                                          <div style={{
                                            padding: '10px',
                                            borderLeft: '5px solid #36b9cc',
                                            backgroundColor: '#f0fcff',
                                            borderRadius: '8px'
                                          }}>
                                            <h6 style={{ color: '#36b9cc', fontWeight: '600' }}>Status</h6>
                                            <p style={{ fontSize: '0.9rem' }}>
                                              <span className={`badge ${
                                                g.status?.toLowerCase() === 'resolved' || g.status?.toLowerCase() === 'solved' || g.status?.toLowerCase() === 'closed' ? 'bg-success' :
                                                g.status?.toLowerCase() === 'in progress' || g.status?.toLowerCase() === 'in-progress' ? 'bg-primary' :
                                                g.status?.toLowerCase() === 'pending' ? 'bg-warning text-dark' :
                                                'bg-secondary'
                                              }`}>
                                                {g.status}
                                              </span>
                                            </p>
                                          </div>
                                        </div>
                                        <div className="mt-3" style={{
                                          padding: '15px',
                                          backgroundColor: '#f8f9fa',
                                          borderRadius: '12px',
                                          border: '1px solid #e3e6f0'
                                        }}>
                                          <h5 style={{ 
                                            color: '#e74a3b', 
                                            fontWeight: '700',
                                            marginBottom: '10px',
                                            fontSize: '1.1rem'
                                          }}>
                                            🛠️ Admin Actions
                                          </h5>
                                          <div className="d-flex flex-wrap gap-2">
                                            <button
                                              className="dashboard-btn"
                                              style={{
                                                background: g.priority?.toLowerCase() === 'high' && g.priority_set_by === 'Admin' 
                                                  ? 'linear-gradient(135deg, #e74a3b 0%, #0b0302 100%)' // Red gradient for remove action
                                                  : g.priority?.toLowerCase() === 'high' 
                                                  ? 'linear-gradient(135deg, #ffc107 0%, #e0a800 100%)' // Yellow for high priority set by student
                                                  : 'linear-gradient(135deg, #fdb813 0%, #e0a800 100%)' // Default color
                                              }}
                                              onClick={() => {
                                                // Toggle priority: if already high priority set by admin, remove it; otherwise set it
                                                if (g.priority?.toLowerCase() === 'high' && g.priority_set_by === 'Admin') {
                                                  handleRemovePriority(g.id);
                                                } else {
                                                  handleSetPriority(g.id);
                                                }
                                              }}
                                            >
                                              {g.priority?.toLowerCase() === 'high' && g.priority_set_by === 'Admin' 
                                                ? '🚫 Remove Priority' 
                                                : g.priority?.toLowerCase() === 'high' 
                                                ? '⚠️ High Priority (Student)' 
                                                : '⚡ Set Priority'}
                                            </button>
                                            <button
                                              className="dashboard-btn"
                                              style={{
                                                background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)'
                                              }}
                                              onClick={() => {
                                                // Implementation for updating status
                                              }}
                                            >
                                              🔄 Update Status
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                              {showMessages[g.id] && (
                                <tr>
                                  <td colSpan="6" style={{ padding: 0 }}>
                                    <div style={{
                                      border: '2px solid #36b9cc',
                                      borderRadius: '12px',
                                      padding: '15px',
                                      backgroundColor: '#f0f8ff',
                                      margin: '10px',
                                      boxShadow: '0 4px 15px rgba(54, 185, 204, 0.2)'
                                    }}>
                                      <h5 style={{ 
                                        color: '#36b9cc', 
                                        borderBottom: '2px solid #36b9cc',
                                        paddingBottom: '8px',
                                        marginBottom: '10px',
                                        fontWeight: '700',
                                        fontSize: '1.1rem'
                                      }}>
                                        📨 Conversation History:
                                      </h5>
                                      {g.messages && g.messages.length > 0 ? (
                                        <>
                                          {g.messages.map((msg) => (
                                            <div key={msg.id} style={{
                                              marginBottom: '10px',
                                              padding: '10px',
                                              backgroundColor: msg.type === 'staff' ? 'white' : '#e8f4fc',
                                              borderRadius: '8px',
                                              borderLeft: `4px solid ${msg.type === 'staff' ? '#36b9cc' : '#4e73df'}`,
                                              boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                            }}>
                                              <div style={{ 
                                                fontWeight: '600', 
                                                color: msg.type === 'staff' ? '#36b9cc' : '#4e73df',
                                                marginBottom: '3px',
                                                fontSize: '0.9rem'
                                              }}>
                                                {msg.sender} ({msg.type === 'staff' ? 'Staff' : 'Student'})
                                              </div>
                                              <div style={{ 
                                                color: '#666',
                                                fontSize: '0.8rem',
                                                marginBottom: '5px'
                                              }}>
                                                {new Date(msg.created_at).toLocaleString()}
                                              </div>
                                              <div style={{ 
                                                color: '#333',
                                                lineHeight: '1.4',
                                                fontSize: '0.9rem'
                                              }}>
                                                {msg.message}
                                              </div>
                                            </div>
                                          ))}
                                        </>
                                      ) : (
                                        <p>No messages yet.</p>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center py-5">
                              <h4>📭 No grievances found</h4>
                              <p>There are no grievances matching your current filter.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
          
          {/* Mobile version */}
          <div className="d-md-none">
            <MobileAdminDashboard 
              role={role}
              stats={stats}
              filteredList={filteredList}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
              timeRange={timeRange}
              setTimeRange={setTimeRange}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              downloadFilteredGrievances={downloadFilteredGrievances}
              expandedGrievance={expandedGrievance}
              setExpandedGrievance={setExpandedGrievance}
              messageCounts={messageCounts}
              toggleMessages={toggleMessages}
              downloadSingleGrievance={downloadSingleGrievance}
              handleSetPriority={handleSetPriority}
              handleRemovePriority={handleRemovePriority}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;