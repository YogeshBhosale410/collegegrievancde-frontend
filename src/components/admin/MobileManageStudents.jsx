import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileManageStudents = ({ 
  students, 
  classes, 
  loading, 
  message,
  handleCreate,
  handleEdit,
  handleDelete,
  searchTerm,
  setSearchTerm
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  // Get class name by ID
  const getClassName = (id) => {
    const cls = classes.find(cls => cls.id === id);
    return cls ? cls.name : 'N/A';
  };

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedStudent) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedStudent ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">🎓 Student Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedStudent(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">ID</div>
              <div className="mobile-info-value">{expandedStudent.id}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Username</div>
              <div className="mobile-info-value">{expandedStudent.username}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Name</div>
              <div className="mobile-info-value">{expandedStudent.name}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Class</div>
              <div className="mobile-info-value">
                <span style={{
                  backgroundColor: '#e8f5e9',
                  color: '#2e7d32',
                  padding: '5px 10px',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: '500'
                }}>
                  {getClassName(expandedStudent.class_id)}
                </span>
              </div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Email</div>
              <div className="mobile-info-value">{expandedStudent.email}</div>
            </div>
            
            {expandedStudent.mobile && (
              <div className="mobile-info-item">
                <div className="mobile-info-label">Mobile</div>
                <div className="mobile-info-value">{expandedStudent.mobile}</div>
              </div>
            )}
            
            {expandedStudent.address && (
              <div className="mobile-info-item">
                <div className="mobile-info-label">Address</div>
                <div className="mobile-info-value">{expandedStudent.address}</div>
              </div>
            )}
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #fdb813 0%, #fda506 100%)'
                }}
                onClick={() => {
                  handleEdit(expandedStudent);
                  setExpandedStudent(null);
                }}
              >
                ✏️ Edit Student
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)'
                }}
                onClick={() => {
                  handleDelete(expandedStudent.id);
                  setExpandedStudent(null);
                }}
              >
                🗑️ Delete Student
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile student item component
  const MobileStudentItem = ({ student }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedStudent(student)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{student.name}</div>
          <div className="mobile-grievance-meta">
            <div className="mobile-meta-item">
              <span>👤</span>
              <span>{student.username}</span>
            </div>
            <div className="mobile-meta-item">
              <span>📚</span>
              <span>{getClassName(student.class_id)}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-meta" style={{ marginTop: '8px' }}>
            <div className="mobile-meta-item">
              <span>📧</span>
              <span>{student.email}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-actions">
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#fdb813', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(student);
              }}
              aria-label="Edit student"
            >
              ✏️
            </button>
            <button
              className="mobile-action-btn touch-friendly"
              style={{ backgroundColor: '#e74a3b', color: 'white' }}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(student.id);
              }}
              aria-label="Delete student"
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
        <h1 className="mobile-title">Manage Students</h1>
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={handleCreate}
          aria-label="Create student"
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
              <a href="/manage-staff" className="nav-link">
                👥 Manage Staff
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-students" className="nav-link active">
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
            <h3>🔍 Search Students</h3>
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
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                  aria-label="Search students"
                />
              </div>
              
              <div className="mobile-filter-group">
                <button 
                  className="mobile-admin-action-btn"
                  style={{
                    background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)',
                    marginTop: '22px'
                  }}
                  onClick={handleCreate}
                >
                  + Create Student
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Mobile Students List */}
        <div className="mobile-grievance-list">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <div className="mt-2">Loading students...</div>
            </div>
          ) : students.length > 0 ? (
            students.map((student) => (
              <MobileStudentItem key={student.id} student={student} />
            ))
          ) : (
            <div className="text-center py-5">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🎓</div>
              <h4>No students found</h4>
              <p>Click "Create Student" to add your first student</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileManageStudents;