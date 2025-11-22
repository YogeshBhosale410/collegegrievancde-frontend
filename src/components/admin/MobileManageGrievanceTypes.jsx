import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileManageGrievanceTypes = ({ 
  grievanceTypes, 
  loading, 
  message,
  handleCreate,
  handleEdit,
  handleDelete
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedType, setExpandedType] = useState(null);

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedType) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedType ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">📋 Grievance Type Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedType(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">ID</div>
              <div className="mobile-info-value">{expandedType.id}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Name</div>
              <div className="mobile-info-value">{expandedType.name}</div>
            </div>
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg,rgb(112, 95, 57) 0%, #fda506 100%)'
                }}
                onClick={() => {
                  handleEdit(expandedType);
                  setExpandedType(null);
                }}
              >
                ✏️ Edit Type
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg,rgb(26, 10, 8) 0%, #c0392b 100%)'
                }}
                onClick={() => {
                  handleDelete(expandedType.id);
                  setExpandedType(null);
                }}
              >
                🗑️ Delete Type
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile grievance type item component
  const MobileGrievanceTypeItem = ({ type }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedType(type)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{type.name}</div>
          
          <div className="mobile-grievance-actions">
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#f6c23e', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(type);
              }}
              aria-label="Edit type"
            >
              ✏️
            </button>
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#e74a3b', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(type.id);
              }}
              aria-label="Delete type"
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
        <h1 className="mobile-title">Manage Types</h1>
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={handleCreate}
          aria-label="Create type"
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
              <a href="/manage-grievance-types" className="nav-link active">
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
        
        <div className="d-flex justify-content-between align-items-center mb-4" style={{ 
          paddingBottom: '15px', 
          borderBottom: '3px solid #f6c23e',
          marginBottom: '20px'
        }}>
          <h2 style={{ 
            color: '#f6c23e',
            fontWeight: '700',
            fontSize: '1.5rem'
          }}>
            📋 Manage Grievance Types
          </h2>
          <button 
            className="mobile-touch-btn"
            onClick={handleCreate}
            style={{
              background: 'linear-gradient(135deg,rgb(243, 195, 73) 0%, #dda20a 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              boxShadow: '0 3px 10px rgba(246, 194, 62, 0.3)'
            }}
          >
            + Create
          </button>
        </div>
        
        {/* Mobile Grievance Types List */}
        <div className="mobile-grievance-list">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <div className="mt-2">Loading grievance types...</div>
            </div>
          ) : grievanceTypes.length > 0 ? (
            grievanceTypes.map((type) => (
              <MobileGrievanceTypeItem key={type.id} type={type} />
            ))
          ) : (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
              <h4>No grievance types found</h4>
              <p>Click "Create New Type" to add your first grievance type</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileManageGrievanceTypes;