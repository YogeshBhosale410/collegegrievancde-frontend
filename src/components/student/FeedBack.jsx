import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const FeedBack = () => {
  const { grievanceId } = useParams(); // Get grievance ID from URL params
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0); // To track hover state for stars
  const [comments, setComments] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating || rating < 1 || rating > 5) {
      alert("Please select a valid rating.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/createFeedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grievance_id: grievanceId,
          student_id: localStorage.getItem("userId"),
          rating,
          comments,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create feedback.");
      }

      alert("Feedback submitted successfully!");
      navigate("/studentdashboard"); // Redirect to dashboard
    } catch (error) {
      console.error("Error submitting feedback:", error);
      alert("Failed to submit feedback.");
    }
  };

  return (
    <div className="container-fluid" style={{ 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7f4 100%)',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div className="d-flex justify-content-between align-items-center mb-4" style={{ 
        padding: '20px', 
        background: 'linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)',
        borderRadius: '12px',
        color: 'white',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
      }}>
        <div>
          <h1 style={{ 
            margin: 0, 
            fontWeight: '700',
            fontSize: '2.2rem'
          }}>
            📊 Create Feedback
          </h1>
          <p style={{ 
            margin: '5px 0 0 0', 
            opacity: '0.9',
            fontSize: '1.1rem'
          }}>
            Share your experience with the resolution
          </p>
        </div>
        <button 
          className="btn" 
          onClick={() => navigate("/studentdashboard")}
          style={{
            background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 25px',
            fontWeight: '600',
            boxShadow: '0 3px 10px rgba(231, 74, 59, 0.3)',
            fontSize: '1.1rem'
          }}
        >
          ← Back to Dashboard
        </button>
      </div>
      
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div style={{
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
            border: '1px solid #e3e6f0',
            padding: '30px',
            marginBottom: '30px'
          }}>
            <h2 style={{ 
              color: '#4e73df',
              fontWeight: '700',
              marginBottom: '25px',
              paddingBottom: '15px',
              borderBottom: '2px solid #e3e6f0'
            }}>
              Rate Your Experience
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="form-label" style={{ 
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '15px',
                  fontSize: '1.2rem'
                }}>
                  How would you rate the resolution of your grievance?
                </label>
                <div className="d-flex justify-content-center align-items-center py-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`star ${
                        star <= (hover || rating) ? "text-warning" : "text-secondary"
                      }`}
                      style={{ 
                        fontSize: "3rem", 
                        cursor: "pointer",
                        transition: 'all 0.2s ease',
                        margin: '0 10px'
                      }}
                      onClick={() => setRating(star)} // Set rating on click
                      onMouseEnter={() => setHover(star)} // Highlight stars on hover
                      onMouseLeave={() => setHover(0)} // Reset highlight on mouse leave
                    >
                      ★
                    </span>
                  ))}
                </div>
                <div className="text-center mt-3">
                  {rating > 0 && (
                    <span style={{ 
                      fontSize: '1.2rem',
                      fontWeight: '600',
                      color: '#f6c23e'
                    }}>
                      {rating === 1 && 'Poor'}
                      {rating === 2 && 'Fair'}
                      {rating === 3 && 'Good'}
                      {rating === 4 && 'Very Good'}
                      {rating === 5 && 'Excellent'}
                    </span>
                  )}
                  {rating === 0 && (
                    <small className="text-danger">Please select a rating.</small>
                  )}
                </div>
              </div>
              
              <div className="mb-4">
                <label htmlFor="comments" className="form-label" style={{ 
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '10px',
                  fontSize: '1.1rem'
                }}>
                  Additional Comments
                </label>
                <textarea
                  id="comments"
                  className="form-control"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows="4"
                  placeholder="Share your feedback here (optional)"
                  style={{
                    borderRadius: '8px',
                    padding: '12px',
                    border: '2px solid #e3e6f0',
                    fontSize: '1rem',
                    minHeight: '120px'
                  }}
                ></textarea>
              </div>
              
              <div className="d-flex justify-content-between mt-5">
                <button 
                  type="button" 
                  className="btn"
                  onClick={() => navigate("/studentdashboard")}
                  style={{
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 30px',
                    fontWeight: '600',
                    fontSize: '1.1rem'
                  }}
                >
                  ← Back to Dashboard
                </button>
                <button 
                  type="submit" 
                  className="btn"
                  style={{
                    background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 30px',
                    fontWeight: '600',
                    boxShadow: '0 3px 10px rgba(28, 200, 138, 0.3)',
                    fontSize: '1.1rem'
                  }}
                >
                  📤 Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedBack;