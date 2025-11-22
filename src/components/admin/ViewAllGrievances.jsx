import React, { useState, useEffect } from "react";
import Navbar from "../shared/Navbar"; // Adjust path
import Sidebar from "./Sidebar"; // Adjust path
import MobileViewAllGrievances from "./MobileViewAllGrievances";
import "./MobileAdmin.css";

const ViewAllGrievances = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/fetchFeedback");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setFeedbacks(data);
      } catch (err) {
        console.error("Error fetching feedback:", err);
        setError("Failed to fetch feedback data");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, []);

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

  return (
    <>
      <Navbar role="admin" />
      {/* Desktop version */}
      <div className="d-none d-md-block">
        <div className="d-flex">
          {/* Sidebar */}
          <Sidebar />

          {/* Main Content */}
          <div
            className="content-wrapper"
            style={{
              marginLeft: "200px", // Adjust to match the width of your sidebar
              padding: "20px",
              width: "100%",
            }}
          >
            <div style={{ 
              marginBottom: '30px',
              paddingBottom: '15px', 
              borderBottom: '3px solid #6f42c1',
            }}>
              <h2 style={{ 
                color: '#6f42c1',
                fontWeight: '700',
                fontSize: '2rem'
              }}>
                📊 View All Grievances Feedback
              </h2>
              <p style={{ 
                color: '#6c757d', 
                marginTop: '5px',
                fontSize: '1.1rem'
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
            
            <div className="row">
              {feedbacks.map((feedback) => (
                <div className="col-md-4 mb-4" key={feedback.feedback_id}>
                  <div 
                    className="card h-100" 
                    style={{ 
                      borderRadius: '12px',
                      border: '1px solid #e3e6f0',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                      transition: 'all 0.3s ease',
                      overflow: 'hidden'
                    }}
                    onMouseEnter={(e) => {
                      e.target.closest('.card').style.transform = 'translateY(-5px)';
                      e.target.closest('.card').style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.closest('.card').style.transform = 'translateY(0)';
                      e.target.closest('.card').style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
                    }}
                  >
                    <div 
                      className="card-header" 
                      style={{ 
                        background: 'linear-gradient(90deg, #6f42c1 0%, #5a32a3 100%)',
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '1.1rem'
                      }}
                    >
                      {feedback.grievance_title}
                    </div>
                    <div className="card-body" style={{ padding: '20px' }}>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h6 className="card-title mb-1" style={{ 
                            color: '#6f42c1', 
                            fontWeight: '700',
                            fontSize: '1.2rem'
                          }}>
                            {feedback.student_name}
                          </h6>
                          <p className="text-muted mb-0">
                            Student
                          </p>
                        </div>
                        <div className="badge" style={{ 
                          backgroundColor: '#e2d9f3',
                          color: '#6f42c1',
                          fontWeight: '600',
                          fontSize: '0.9rem'
                        }}>
                          #{feedback.grievance_id}
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <h6 style={{ 
                          color: '#495057', 
                          fontWeight: '600',
                          marginBottom: '10px'
                        }}>
                          Rating:
                        </h6>
                        {renderStars(feedback.feedback_rating)}
                      </div>
                      
                      {feedback.feedback_comment && (
                        <div>
                          <h6 style={{ 
                            color: '#495057', 
                            fontWeight: '600',
                            marginBottom: '10px'
                          }}>
                            Comment:
                          </h6>
                          <p className="mb-0" style={{ 
                            fontStyle: 'italic',
                            color: '#6c757d',
                            lineHeight: '1.5'
                          }}>
                            "{feedback.feedback_comment}"
                          </p>
                        </div>
                      )}
                    </div>
                    <div 
                      className="card-footer" 
                      style={{ 
                        backgroundColor: '#f8f9fa',
                        borderTop: '1px solid #e9ecef',
                        padding: '15px 20px',
                        fontSize: '0.85rem',
                        color: '#6c757d'
                      }}
                    >
                      Resolved on: {new Date(feedback.resolved_date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile version */}
      <div className="d-md-none">
        <MobileViewAllGrievances 
          feedbacks={feedbacks}
          loading={loading}
          error={error}
        />
      </div>
    </>
  );
};

export default ViewAllGrievances;