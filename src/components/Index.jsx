import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Index.css"; // Import CSS file for styling

const Index = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation after component mounts
    setIsVisible(true);
  }, []);

  return (
    <div className="index-container">
      {/* Section 1: Heading and Login Info */}
      <section className={`section-one ${isVisible ? 'fade-in' : ''}`}>
        <h1>Welcome to College Grievance Portal</h1>
        <p>Choose the Preferred Login Below</p>
      </section>

      {/* Section 2: Cards */}
      <section className={`section-two ${isVisible ? 'slide-up' : ''}`}>
        <div className="cards-container">
          {/* Student Card */}
          <div className="card">
            <div className="image-container">
              <img
                src="/images/student.jpeg"
                alt="Student Login"
                className="card-image"
              />
            </div>
            <button
              className="card-button"
              onClick={() => navigate("/studentlogin")}
            >
              User Login
            </button>
          </div>

          {/* Admin Card */}
          <div className="card">
            <div className="image-container">
              <img
                src="/images/admin.jpeg"
                alt="Admin Login"
                className="card-image"
              />
            </div>
            <button
              className="card-button"
              onClick={() => navigate("/adminlogin")}
            >
              Admin Login
            </button>
          </div>

          {/* Staff Card */}
          <div className="card">
            <div className="image-container">
              <img
                src="/images/staff.jpeg"
                alt="Staff Login"
                className="card-image"
              />
            </div>
            <button
              className="card-button"
              onClick={() => navigate("/stafflogin")}
            >
              Staff Login
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;