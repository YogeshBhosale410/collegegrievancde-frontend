import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MobileAdmin.css";

const MobileGrievanceDetail = ({ 
  grievance, 
  status, 
  setStatus, 
  handleStatusUpdate, 
  handleSetPriority, 
  handleRemovePriority 
}) => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="mobile-dashboard-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          ☰
        </button>
        <h1 className="mobile-title">Grievance Details</h1>
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          ←
        </button>
      </div>
      
      {/* Mobile Sidebar Overlay */}
      <div className={`mobile-sidebar-overlay ${sidebarOpen ? 'show' : ''}`}>
        <div className="mobile-sidebar-content">
          <div className="mobile-sidebar-header">
            <h2>Menu</h2>
            <button 
              className="mobile-sidebar-close touch-friendly"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          <ul className="mobile-sidebar-nav">
            <li className="nav-item">
              <a href="/admin" className="nav-link">
                📊 Dashboard
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-classes" className="nav-link">
                📚 Manage Classes/Semester
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-grievance-types" className="nav-link">
                📋 Manage Grievance Types
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-staff" className="nav-link">
                👥 Manage Staff
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-students" className="nav-link">
                🎓 Manage Students
              </a>
            </li>
            <li className="nav-item">
              <a href="/view-all-grievances" className="nav-link">
                📊 View Grievances Feedback
              </a>
            </li>
          </ul>
        </div>
      </div>
      
      {/* Mobile Dashboard Content */}
      <div className="mobile-dashboard-content">
        {grievance ? (
          <div 
            className="card" 
            style={{ 
              width: "100%", 
              minWidth: "auto",
              borderRadius: '12px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              border: '1px solid #e3e6f0'
            }}
          >
            <div className="card-body">
              <h3 className="card-title" style={{ 
                color: '#4e73df',
                fontWeight: '700',
                fontSize: '1.5rem',
                marginBottom: '20px'
              }}>
                {grievance.title}
              </h3>
              
              <div className="mobile-detail-info">
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Description</div>
                  <div className="mobile-info-value">{grievance.description}</div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Status</div>
                  <div className="mobile-info-value">
                    <span 
                      className="mobile-status-badge"
                      style={{
                        backgroundColor: 
                          grievance.status?.toLowerCase() === 'resolved' || 
                          grievance.status?.toLowerCase() === 'solved' || 
                          grievance.status?.toLowerCase() === 'closed' ? '#1cc88a' :
                          grievance.status?.toLowerCase() === 'in progress' || 
                          grievance.status?.toLowerCase() === 'in-progress' ? '#4e73df' :
                          grievance.status?.toLowerCase() === 'pending' ? '#f6c23e' : '#858796',
                        color: 
                          grievance.status?.toLowerCase() === 'pending' ? '#000' : '#fff'
                      }}
                    >
                      {grievance.status}
                    </span>
                  </div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Priority</div>
                  <div className="mobile-info-value">
                    <span 
                      className="mobile-priority-badge"
                      style={{
                        backgroundColor: 
                          grievance.priority?.toLowerCase() === 'high' ? '#e74a3b' :
                          grievance.priority?.toLowerCase() === 'medium' ? '#f6c23e' :
                          grievance.priority?.toLowerCase() === 'low' ? '#1cc88a' : '#858796',
                        color: 
                          grievance.priority?.toLowerCase() === 'medium' ? '#000' : '#fff'
                      }}
                    >
                      {grievance.priority}
                    </span>
                    {String(grievance.priority_set_by).toLowerCase() === 'admin' && (
                      <span className="badge bg-dark ms-2">by Admin</span>
                    )}
                  </div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Created At</div>
                  <div className="mobile-info-value">
                    {new Date(grievance.created_at).toLocaleString()}
                  </div>
                </div>
                
                {grievance.image && (
                  <div className="mobile-info-item">
                    <div className="mobile-info-label">Image</div>
                    <div className="mobile-info-value">
                      <img
                        src={`http://localhost:5000/${grievance.image}`}
                        alt="Grievance"
                        className="img-fluid mt-3"
                        style={{ width: "100%", maxWidth: "100%", height: "auto", objectFit: "cover", borderRadius: '8px' }}
                      />
                    </div>
                  </div>
                )}
              </div>
              
              {/* Priority Management */}
              <div className="mobile-admin-actions">
                {String(grievance.priority_set_by).toLowerCase() === 'admin' ? (
                  <button
                    className="mobile-admin-action-btn"
                    style={{
                      background: 'linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)'
                    }}
                    onClick={handleRemovePriority}
                  >
                    🚫 Remove Admin Priority
                  </button>
                ) : (
                  <button
                    className="mobile-admin-action-btn"
                    style={{
                      background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)'
                    }}
                    onClick={handleSetPriority}
                  >
                    ⚡ Set as High Priority
                  </button>
                )}
              </div>
              
              {/* Update Status */}
              <div className="mobile-admin-actions">
                <div className="mb-3">
                  <label htmlFor="status" className="form-label" style={{ fontWeight: '500' }}>
                    Update Status:
                  </label>
                  <select
                    id="status"
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={{
                      borderRadius: '8px',
                      padding: '12px',
                      border: '2px solid #e3e6f0'
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In-Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <button
                  className="mobile-admin-action-btn"
                  style={{
                    background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)'
                  }}
                  onClick={handleStatusUpdate}
                >
                  🔄 Update Status
                </button>
              </div>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: '#6c757d'
                }}
                onClick={() => navigate(-1)}
              >
                ← Back
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-5">
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
            <h4>No grievance found</h4>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileGrievanceDetail;