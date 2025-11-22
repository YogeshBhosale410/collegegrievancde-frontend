import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileManageClasses = ({ 
  classes, 
  loading, 
  message,
  handleCreate,
  handleEdit,
  handleDelete
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedClass, setExpandedClass] = useState(null);

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedClass) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedClass ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">🏫 Class Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedClass(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">ID</div>
              <div className="mobile-info-value">{expandedClass.id}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Name</div>
              <div className="mobile-info-value">{expandedClass.name}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Description</div>
              <div className="mobile-info-value">{expandedClass.description}</div>
            </div>
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #fdb813 0%, #fda506 100%)'
                }}
                onClick={() => {
                  handleEdit(expandedClass);
                  setExpandedClass(null);
                }}
              >
                ✏️ Edit Class
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)'
                }}
                onClick={() => {
                  handleDelete(expandedClass.id);
                  setExpandedClass(null);
                }}
              >
                🗑️ Delete Class
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile class item component
  const MobileClassItem = ({ classItem }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedClass(classItem)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{classItem.name}</div>
          <div className="mobile-grievance-meta">
            <div className="mobile-meta-item">
              <span>📋</span>
              <span>{classItem.description}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-actions">
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#fdb813', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(classItem);
              }}
              aria-label="Edit class"
            >
              ✏️
            </button>
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#e74a3b', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(classItem.id);
              }}
              aria-label="Delete class"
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
        <h1 className="mobile-title">Manage Classes</h1>
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={handleCreate}
          aria-label="Create class"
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
              <a href="/manage-classes" className="nav-link active">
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
          borderBottom: '3px solid #36b9cc',
          marginBottom: '20px'
        }}>
          <h2 style={{ 
            color: '#36b9cc',
            fontWeight: '700',
            fontSize: '1.5rem'
          }}>
            🏫 Manage Classes/Semesters
          </h2>
          <button 
            className="mobile-touch-btn"
            onClick={handleCreate}
            style={{
              background: 'linear-gradient(135deg, #36b9cc 0%, #258391 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              boxShadow: '0 3px 10px rgba(54, 185, 204, 0.3)'
            }}
          >
            + Create
          </button>
        </div>
        
        {/* Mobile Classes List */}
        <div className="mobile-grievance-list">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-info" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <div className="mt-2">Loading classes...</div>
            </div>
          ) : classes.length > 0 ? (
            classes.map((classItem) => (
              <MobileClassItem key={classItem.id} classItem={classItem} />
            ))
          ) : (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🏫</div>
              <h4>No classes found</h4>
              <p>Click "Create New Class" to add your first class</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileManageClasses;