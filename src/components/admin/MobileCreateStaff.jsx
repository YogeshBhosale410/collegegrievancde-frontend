import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileCreateStaff = ({ 
  name, 
  setName, 
  username, 
  setUsername, 
  password, 
  setPassword, 
  grievanceTypeId, 
  setGrievanceTypeId, 
  grievanceTypes, 
  message, 
  handleSubmit 
}) => {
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
        <h1 className="mobile-title">Create Staff</h1>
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
          <h3 className="text-center mb-4" style={{ 
            color: '#4e73df',
            fontWeight: '700',
            fontSize: '1.5rem',
            padding: '15px 0'
          }}>
            Create Staff
          </h3>

          {message && (
            <div className="alert alert-info" style={{ borderRadius: '8px' }}>
              {message}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label" style={{ fontWeight: '500' }}>
                Full Name
              </label>
              <input
                type="text"
                id="name"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="username" className="form-label" style={{ fontWeight: '500' }}>
                Username
              </label>
              <input
                type="text"
                id="username"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="password" className="form-label" style={{ fontWeight: '500' }}>
                Password
              </label>
              <input
                type="password"
                id="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="grievanceTypeId" className="form-label" style={{ fontWeight: '500' }}>
                Grievance Type
              </label>
              <select
                id="grievanceTypeId"
                className="form-select"
                value={grievanceTypeId}
                onChange={(e) => setGrievanceTypeId(e.target.value)}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              >
                <option value="">Select Grievance Type</option>
                {grievanceTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <button 
              type="submit" 
              className="mobile-admin-action-btn"
              style={{
                background: 'linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                boxShadow: '0 3px 10px rgba(78, 115, 223, 0.3)',
                width: '100%'
              }}
            >
              Create Staff
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MobileCreateStaff;