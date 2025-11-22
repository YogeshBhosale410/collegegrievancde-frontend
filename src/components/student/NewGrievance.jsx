import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const NewGrievance = () => {
  const usrId = localStorage.getItem("userId");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [image, setImage] = useState(null);
  const [grievanceTypes, setGrievanceTypes] = useState([]);
  const [grievanceTypeId, setGrievanceTypeId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch grievance types from the backend
    const fetchGrievanceTypes = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/fetchgrievancetypes"
        );
        const data = await response.json();
        setGrievanceTypes(data.result);
      } catch (error) {
        console.error("Error fetching grievance types:", error);
      }
    };

    fetchGrievanceTypes();
  }, []);

  const handleFileChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleLogout=()=>{
    navigate("/");
  }

  // Speech Recognition Logic
  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; // Set language (can be changed)

    recognition.onstart = () => {
      console.log("Voice recognition started...");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript; // Get voice input
      setDescription((prev) => prev + " " + transcript); // Append to description
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      alert("Error occurred while recognizing voice.");
    };

    recognition.start();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const studentId = localStorage.getItem("userId"); // Get studentId from localStorage
    console.log("Retrieved Student ID:", studentId);

    // Check if studentId is available
    if (!studentId) {
      alert("Student not logged in. Please log in first.");
      navigate("/login"); // Redirect to login if studentId is not available
      return;
    }

    const formData = new FormData();
    formData.append("student_id", usrId);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("priority", priority);
    formData.append("grievance_type_id", grievanceTypeId); // Add grievance type ID
    if (image) formData.append("image", image);

    try {
      const response = await fetch("http://localhost:5000/api/grievances", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        alert("Grievance submitted successfully!");
        navigate("/studentdashboard");
      } else {
        const errorData = await response.json();
        console.error("Error submitting grievance:", errorData);
        alert("Failed to submit grievance.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while submitting the grievance.");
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
            📝 Submit a New Grievance
          </h1>
          <p style={{ 
            margin: '5px 0 0 0', 
            opacity: '0.9',
            fontSize: '1.1rem'
          }}>
            Share your concerns with the administration
          </p>
        </div>
        <button 
          className="btn" 
          onClick={handleLogout} 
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
          🔒 Log Out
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
              Grievance Details
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="title" className="form-label" style={{ 
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '10px',
                  fontSize: '1.1rem'
                }}>
                  Grievance Title
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={{
                    borderRadius: '8px',
                    padding: '12px',
                    border: '2px solid #e3e6f0',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="description" className="form-label" style={{ 
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '10px',
                  fontSize: '1.1rem'
                }}>
                  Description
                </label>
                <textarea
                  className="form-control"
                  id="description"
                  rows="5"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  style={{
                    borderRadius: '8px',
                    padding: '12px',
                    border: '2px solid #e3e6f0',
                    fontSize: '1rem',
                    minHeight: '150px'
                  }}
                ></textarea>
                <button
                  type="button"
                  className="btn mt-3"
                  onClick={startVoiceInput}
                  style={{
                    background: 'linear-gradient(135deg, #6f42c1 0%, #5a32a3 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 20px',
                    fontWeight: '600',
                    boxShadow: '0 3px 10px rgba(111, 66, 193, 0.3)',
                    fontSize: '1rem'
                  }}
                >
                  🎤 Speak Description
                </button>
              </div>

              <div className="row">
                <div className="col-md-6 mb-4">
                  <label htmlFor="priority" className="form-label" style={{ 
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '10px',
                    fontSize: '1.1rem'
                  }}>
                    Priority
                  </label>
                  <select
                    className="form-control"
                    id="priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    style={{
                      borderRadius: '8px',
                      padding: '12px',
                      border: '2px solid #e3e6f0',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="col-md-6 mb-4">
                  <label htmlFor="grievanceType" className="form-label" style={{ 
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: '10px',
                    fontSize: '1.1rem'
                  }}>
                    Grievance Type
                  </label>
                  <select
                    className="form-control"
                    id="grievanceType"
                    value={grievanceTypeId}
                    onChange={(e) => setGrievanceTypeId(e.target.value)}
                    required
                    style={{
                      borderRadius: '8px',
                      padding: '12px',
                      border: '2px solid #e3e6f0',
                      fontSize: '1rem'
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
              </div>

              <div className="mb-4">
                <label htmlFor="image" className="form-label" style={{ 
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: '10px',
                  fontSize: '1.1rem'
                }}>
                  Attach an Image (Optional)
                </label>
                <input
                  type="file"
                  className="form-control"
                  id="image"
                  onChange={handleFileChange}
                  style={{
                    borderRadius: '8px',
                    padding: '12px',
                    border: '2px solid #e3e6f0',
                    fontSize: '1rem'
                  }}
                />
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
                  📤 Submit Grievance
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewGrievance;