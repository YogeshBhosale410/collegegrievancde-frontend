import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MobileAdmin.css";

const MobileGrievanceTypePage = ({ 
  type, 
  grievances, 
  priority, 
  setPriority, 
  loading, 
  error,
  expandedGrievance,
  setExpandedGrievance
}) => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedGrievance) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedGrievance ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">📋 Grievance Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedGrievance(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">Title</div>
              <div className="mobile-info-value">{expandedGrievance.title}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Status</div>
              <div className="mobile-info-value">
                <span 
                  className="mobile-status-badge"
                  style={{
                    backgroundColor: 
                      expandedGrievance.status?.toLowerCase() === 'resolved' || 
                      expandedGrievance.status?.toLowerCase() === 'solved' || 
                      expandedGrievance.status?.toLowerCase() === 'closed' ? '#1cc88a' :
                      expandedGrievance.status?.toLowerCase() === 'in progress' || 
                      expandedGrievance.status?.toLowerCase() === 'in-progress' ? '#4e73df' :
                      expandedGrievance.status?.toLowerCase() === 'pending' ? '#f6c23e' : '#858796',
                    color: 
                      expandedGrievance.status?.toLowerCase() === 'pending' ? '#000' : '#fff'
                  }}
                >
                  {expandedGrievance.status}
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
                      expandedGrievance.priority?.toLowerCase() === 'high' ? '#e74a3b' :
                      expandedGrievance.priority?.toLowerCase() === 'medium' ? '#f6c23e' :
                      expandedGrievance.priority?.toLowerCase() === 'low' ? '#1cc88a' : '#858796',
                    color: 
                      expandedGrievance.priority?.toLowerCase() === 'medium' ? '#000' : '#fff'
                  }}
                >
                  {expandedGrievance.priority}
                </span>
              </div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Date</div>
              <div className="mobile-info-value">
                {new Date(expandedGrievance.created_at).toLocaleDateString()}
              </div>
            </div>
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)'
                }}
                onClick={() => {
                  navigate(`/grievance/${expandedGrievance.id}`);
                  setExpandedGrievance(null);
                }}
              >
                👁️ View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile grievance item component
  const MobileGrievanceItem = ({ grievance }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedGrievance(grievance)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{grievance.title}</div>
          <div className="mobile-grievance-meta">
            <div className="mobile-meta-item">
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
            <div className="mobile-meta-item">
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
            </div>
          </div>
          
          <div className="mobile-grievance-meta" style={{ marginTop: '8px' }}>
            <div className="mobile-meta-item">
              <span>📅</span>
              <span>{new Date(grievance.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-actions">
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#4e73df', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/grievance/${grievance.id}`);
              }}
              aria-label="View details"
            >
              👁️
            </button>
          </div>
        </div>
      </div>
    );
  };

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
        <h1 className="mobile-title">Grievances</h1>
        <div style={{ width: '30px' }}></div> {/* Spacer for alignment */}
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
        <h2 style={{ 
          color: '#4e73df',
          fontWeight: '700',
          fontSize: '1.5rem',
          marginBottom: '20px'
        }}>
          Grievances for {type}
        </h2>

        {/* Priority Filter */}
        <div className="mobile-filters">
          <div className="mobile-filters-header">
            <h3>🔍 Filter by Priority</h3>
          </div>
          <div className="mobile-filters-content">
            <div className="mobile-filter-row">
              <div className="mobile-filter-group">
                <select
                  className="form-control"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{
                    borderRadius: '8px',
                    padding: '12px',
                    border: '2px solid #e3e6f0'
                  }}
                >
                  <option value="">All</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Grievances List */}
        <div className="mobile-grievance-list">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <div className="mt-2">Loading grievances...</div>
            </div>
          ) : error ? (
            <div className="alert alert-danger" style={{ borderRadius: '8px' }}>
              {error}
            </div>
          ) : grievances.length > 0 ? (
            grievances.map((grievance) => (
              <MobileGrievanceItem key={grievance.id} grievance={grievance} />
            ))
          ) : (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
              <h4>No grievances found</h4>
              <p>There are no grievances matching your current filter.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileGrievanceTypePage;