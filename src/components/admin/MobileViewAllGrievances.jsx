import React, { useState } from "react";
import "./MobileAdmin.css";

const MobileViewAllGrievances = ({ 
  feedbacks, 
  loading, 
  error
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedFeedback, setExpandedFeedback] = useState(null);

  // Function to render stars based on rating
  const renderStars = (rating) => {
    return (
      <div>
        {[...Array(5)].map((_, i) => (
          <span 
            key={i} 
            style={{ 
              color: i < rating ? '#f6c23e' : '#e0e0e0', 
              fontSize: '1.5rem' 
            }}
          >
            ★
          </span>
        ))}
        <span style={{ marginLeft: '10px', fontWeight: '600', color: '#333' }}>
          {rating}/5
        </span>
      </div>
    );
  };

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedFeedback) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedFeedback ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">📊 Feedback Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedFeedback(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">Grievance Title</div>
              <div className="mobile-info-value">{expandedFeedback.grievance_title}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Student Name</div>
              <div className="mobile-info-value">{expandedFeedback.student_name}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Rating</div>
              <div className="mobile-info-value">
                {renderStars(expandedFeedback.feedback_rating)}
              </div>
            </div>
            
            {expandedFeedback.feedback_comment && (
              <div className="mobile-info-item">
                <div className="mobile-info-label">Comment</div>
                <div className="mobile-info-value" style={{ 
                  fontStyle: 'italic',
                  color: '#6c757d',
                  lineHeight: '1.5'
                }}>
                  "{expandedFeedback.feedback_comment}"
                </div>
              </div>
            )}
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Resolved Date</div>
              <div className="mobile-info-value">
                {new Date(expandedFeedback.resolved_date).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile feedback item component
  const MobileFeedbackItem = ({ feedback }) => {
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedFeedback(feedback)}
      >
        <div className="mobile-grievance-swipe-content">
          <div className="mobile-grievance-title">{feedback.grievance_title}</div>
          <div className="mobile-grievance-meta">
            <div className="mobile-meta-item">
              <span>👤</span>
              <span>{feedback.student_name}</span>
            </div>
            <div className="mobile-meta-item">
              <span>📅</span>
              <span>{new Date(feedback.resolved_date).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="mobile-grievance-meta" style={{ marginTop: '8px' }}>
            <div className="mobile-meta-item">
              {renderStars(feedback.feedback_rating)}
            </div>
          </div>
          
          {feedback.feedback_comment && (
            <div className="mobile-grievance-meta" style={{ marginTop: '8px' }}>
              <div className="mobile-meta-item">
                <span>💬</span>
                <span style={{ 
                  fontStyle: 'italic',
                  color: '#6c757d',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  "{feedback.feedback_comment}"
                </span>
              </div>
            </div>
          )}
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
        <h1 className="mobile-title">View Feedback</h1>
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
              <a href="/view-all-grievances" className="nav-link active">
                📊 View Grievances Feedback
              </a>
            </li>
          </ul>
        </div>
      </div>
      
      {/* Mobile Dashboard Content */}
      <div className="mobile-dashboard-content">
        <div style={{ 
          marginBottom: '20px',
          paddingBottom: '15px', 
          borderBottom: '3px solid #6f42c1',
        }}>
          <h2 style={{ 
            color: '#6f42c1',
            fontWeight: '700',
            fontSize: '1.5rem'
          }}>
            📊 View All Grievances Feedback
          </h2>
          <p style={{ 
            color: '#6c757d', 
            marginTop: '5px',
            fontSize: '0.9rem'
          }}>
            Feedback from students on resolved grievances
          </p>
        </div>
        
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-purple" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <div className="mt-2">Loading feedback data...</div>
          </div>
        )}
        
        {error && (
          <div className="alert alert-danger" style={{ borderRadius: '8px' }}>
            {error}
          </div>
        )}
        
        {!loading && !error && feedbacks.length === 0 && (
          <div className="text-center py-5" style={{ 
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
            border: '1px solid #e3e6f0'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📊</div>
            <h4 style={{ color: '#6c757d', fontWeight: '600' }}>No feedback data available</h4>
            <p className="mt-2" style={{ color: '#adb5bd' }}>No students have provided feedback on resolved grievances yet.</p>
          </div>
        )}
        
        {/* Mobile Feedback List */}
        <div className="mobile-grievance-list">
          {feedbacks.map((feedback) => (
            <MobileFeedbackItem key={feedback.feedback_id} feedback={feedback} />
          ))}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileViewAllGrievances;