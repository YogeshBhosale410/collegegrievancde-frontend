import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileNewStudent = ({ 
  classes, 
  formData, 
  handleInputChange, 
  handleSubmit, 
  message 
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
        <h1 className="mobile-title">Add Student</h1>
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
            color: '#1cc88a',
            fontWeight: '700',
            fontSize: '1.5rem',
            padding: '15px 0'
          }}>
            Add New Student
          </h3>

          {message && (
            <div className="alert alert-info" style={{ borderRadius: '8px' }}>
              {message}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label" style={{ fontWeight: '500' }}>
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="form-control"
                value={formData.username}
                onChange={handleInputChange}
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
                name="password"
                className="form-control"
                value={formData.password}
                onChange={handleInputChange}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="name" className="form-label" style={{ fontWeight: '500' }}>
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleInputChange}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="class_id" className="form-label" style={{ fontWeight: '500' }}>
                Class
              </label>
              <select
                id="class_id"
                name="class_id"
                className="form-select"
                value={formData.class_id}
                onChange={handleInputChange}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              >
                <option value="">Select Class</option>
                {Array.isArray(classes) &&
                  classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label" style={{ fontWeight: '500' }}>
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleInputChange}
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="mobile" className="form-label" style={{ fontWeight: '500' }}>
                Mobile
              </label>
              <input
                type="text"
                id="mobile"
                name="mobile"
                className="form-control"
                value={formData.mobile}
                onChange={handleInputChange}
                maxLength="10"
                required
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="address" className="form-label" style={{ fontWeight: '500' }}>
                Address
              </label>
              <textarea
                id="address"
                name="address"
                className="form-control"
                value={formData.address}
                onChange={handleInputChange}
                required
                rows="3"
                style={{
                  borderRadius: '8px',
                  padding: '12px',
                  border: '2px solid #e3e6f0'
                }}
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="mobile-admin-action-btn"
              style={{
                background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                boxShadow: '0 3px 10px rgba(28, 200, 138, 0.3)',
                width: '100%'
              }}
            >
              Add Student
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MobileNewStudent;