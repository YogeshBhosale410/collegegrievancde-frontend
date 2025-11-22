import React, { useState, useEffect } from "react";
import "./MobileAdmin.css";

const MobileManageStaff = ({ 
  staff, 
  grievanceTypes, 
  loading, 
  message,
  handleCreate,
  handleEdit,
  handleDelete,
  searchTerm,
  setSearchTerm
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedStaff, setExpandedStaff] = useState(null);
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  // Get grievance type name by ID
  const getGrievanceTypeName = (id) => {
    const type = grievanceTypes.find(type => type.id === id);
    return type ? type.name : 'N/A';
  };

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedStaff) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedStaff ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">👥 Staff Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedStaff(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">ID</div>
              <div className="mobile-info-value">{expandedStaff.id}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Name</div>
              <div className="mobile-info-value">{expandedStaff.name}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Username</div>
              <div className="mobile-info-value">{expandedStaff.username}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Grievance Type</div>
              <div className="mobile-info-value">
                <span style={{
                  backgroundColor: '#e3f2fd',
                  color: '#1976d2',
                  padding: '5px 10px',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: '500'
                }}>
                  {getGrievanceTypeName(expandedStaff.grievance_type_id)}
                </span>
              </div>
            </div>
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #fdb813 0%, #fda506 100%)'
                }}
                onClick={() => {
                  handleEdit(expandedStaff);
                  setExpandedStaff(null);
                }}
              >
                ✏️ Edit Staff
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)'
                }}
                onClick={() => {
                  handleDelete(expandedStaff.id);
                  setExpandedStaff(null);
                }}
              >
                🗑️ Delete Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile staff item component
  const MobileStaffItem = ({ staffMember }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedStaff(staffMember)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{staffMember.name}</div>
          <div className="mobile-grievance-meta">
            <div className="mobile-meta-item">
              <span>👤</span>
              <span>{staffMember.username}</span>
            </div>
            <div className="mobile-meta-item">
              <span>📋</span>
              <span>{getGrievanceTypeName(staffMember.grievance_type_id)}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-actions">
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#fdb813', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(staffMember);
              }}
              aria-label="Edit staff"
            >
              ✏️
            </button>
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#e74a3b', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(staffMember.id);
              }}
              aria-label="Delete staff"
            >
              🗑️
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
        <h1 className="mobile-title">Manage Staff</h1>
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={handleCreate}
          aria-label="Create staff"
        >
          +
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
              <a href="/manage-staff" className="nav-link active">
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
        {message && (
          <div
            className={`alert ${
              message.includes("Failed") || message.includes("failed")
                ? "alert-danger"
                : "alert-success"
            }`}
            style={{
              borderRadius: '8px',
              fontWeight: '500',
              marginBottom: '15px'
            }}
          >
            {message}
          </div>
        )}
        
        {/* Mobile Filters with collapsible design */}
        <div className="mobile-filters">
          <div 
            className="mobile-filters-header"
            onClick={() => setFiltersExpanded(!filtersExpanded)}
          >
            <h3>🔍 Search Staff</h3>
            <button 
              className={`mobile-filters-toggle touch-friendly ${filtersExpanded ? 'rotated' : ''}`}
              aria-label="Toggle filters"
            >
              ▼
            </button>
          </div>
          <div className={`mobile-filters-content ${!filtersExpanded ? 'collapsed' : ''}`}>
            <div className="mobile-filter-row">
              <div className="mobile-filter-group">
                <div className="mobile-filter-label">🔍 Search</div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                  aria-label="Search staff"
                />
              </div>
              
              <div className="mobile-filter-group">
                <button 
                  className="mobile-admin-action-btn"
                  style={{
                    background: 'linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)',
                    marginTop: '22px'
                  }}
                  onClick={handleCreate}
                >
                  + Create Staff
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Mobile Staff List */}
        <div className="mobile-grievance-list">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <div className="mt-2">Loading staff members...</div>
            </div>
          ) : staff.length > 0 ? (
            staff.map((staffMember) => (
              <MobileStaffItem key={staffMember.id} staffMember={staffMember} />
            ))
          ) : (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>👥</div>
              <h4>No staff members found</h4>
              <p>Click "Create Staff" to add your first staff member</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileManageStaff;