import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../shared/Dashboard.css"; // Import the shared dashboard CSS

const StudentDashboard = () => {
  const username = localStorage.getItem("username");
  const userId = localStorage.getItem("userId");

  const [grievances, setGrievances] = useState([]);
  const [showMessages, setShowMessages] = useState({});
  const [showDetails, setShowDetails] = useState({}); // New state for grievance details
  const [replyText, setReplyText] = useState({}); // Store reply text for each grievance
  const [loading, setLoading] = useState({}); // Loading states for async operations
  const [initialLoading, setInitialLoading] = useState(true); // Loading state for initial data fetch
  const [searchTerm, setSearchTerm] = useState(""); // Search term for filtering grievances
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      alert("Please log in first!");
      navigate("/login");
      return;
    }

    const fetchGrievances = async () => {
      try {
        setInitialLoading(true);
        const response = await fetch(
          `http://localhost:5000/api/getGrievancesByStudent/${userId}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch grievances");
        }

        const data = await response.json();
        setGrievances(data.grievances || []);
      } catch (error) {
        console.error("Error fetching grievances:", error);
        alert("Failed to fetch grievances!");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchGrievances();
  }, [userId, navigate]);

  
  const handleLogout = () => {
    navigate("/");
  }
  
  const toggleDetails = (grievanceId) => {
    // Close messages view when opening details
    setShowMessages(prev => ({ ...prev, [grievanceId]: false }));
    setShowDetails(prev => ({ ...prev, [grievanceId]: !prev[grievanceId] }));
  }
  
  const toggleMessages = async (grievanceId) => {
    // If messages are already loaded, just toggle visibility
    if (showMessages[grievanceId]) {
      setShowMessages(prev => ({ ...prev, [grievanceId]: false }));
      return;
    }
    
    // Close details view when opening messages
    setShowDetails(prev => ({ ...prev, [grievanceId]: false }));
    
    // Set loading state
    setLoading(prev => ({ ...prev, [grievanceId]: true }));
    
    // Load messages if not already loaded
    try {
      const response = await fetch(
        `http://localhost:5000/api/grievances/${grievanceId}/conversation`
      );
      
      if (!response.ok) {
        // Fallback to old messages endpoint if conversation endpoint is not available
        const fallbackResponse = await fetch(
          `http://localhost:5000/api/grievances/${grievanceId}/messages`
        );
        
        if (!fallbackResponse.ok) throw new Error("Failed to fetch messages");
        
        const data = await fallbackResponse.json();
        if (data.success) {
          // Update grievances with messages
          setGrievances(prev => prev.map(g => 
            g.id === grievanceId ? { ...g, messages: data.messages } : g
          ));
          setShowMessages(prev => ({ ...prev, [grievanceId]: true }));
        }
        return;
      }
      
      const data = await response.json();
      if (data.success) {
        // Update grievances with messages
        setGrievances(prev => prev.map(g => 
          g.id === grievanceId ? { ...g, messages: data.messages } : g
        ));
        setShowMessages(prev => ({ ...prev, [grievanceId]: true }));
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      alert("Failed to fetch messages! The system may still be setting up.");
    } finally {
      // Reset loading state
      setLoading(prev => ({ ...prev, [grievanceId]: false }));
    }
  };

  // Handle reply text change
  const handleReplyChange = (grievanceId, text) => {
    setReplyText(prev => ({ ...prev, [grievanceId]: text }));
  };

  // Send reply to staff
  const sendReply = async (grievanceId) => {
    const reply = replyText[grievanceId];
    if (!reply || reply.trim() === '') {
      alert("Please enter a reply message");
      return;
    }

    // Set loading state
    setLoading(prev => ({ ...prev, [`reply_${grievanceId}`]: true }));
    
    try {
      const response = await fetch("http://localhost:5000/api/student/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          grievance_id: grievanceId,
          student_id: userId,
          message: reply
        }),
      });

      if (!response.ok) throw new Error("Failed to send reply");

      const data = await response.json();
      if (data.success) {
        // Clear the reply text
        setReplyText(prev => ({ ...prev, [grievanceId]: '' }));
        // Refresh messages
        await toggleMessages(grievanceId);
        alert("Reply sent successfully!");
      }
    } catch (error) {
      console.error("Error sending reply:", error);
      alert("Failed to send reply!");
    } finally {
      // Reset loading state
      setLoading(prev => ({ ...prev, [`reply_${grievanceId}`]: false }));
    }
  };

  // Filter grievances based on search term
  const filteredGrievances = useMemo(() => {
    if (!searchTerm) return grievances;
    
    const term = searchTerm.toLowerCase();
    return grievances.filter(grievance => 
      grievance.title?.toLowerCase().includes(term) ||
      grievance.description?.toLowerCase().includes(term) ||
      grievance.status?.toLowerCase().includes(term) ||
      grievance.priority?.toLowerCase().includes(term)
    );
  }, [grievances, searchTerm]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h1>👋 Hello, {username}!</h1>
            <p>Welcome to your Student Dashboard</p>
          </div>
          <div className="d-flex justify-content-between">
            <button 
              className="dashboard-btn" 
              onClick={handleLogout}
            >
              🔒 Log Out
            </button>
          </div>
        </div>
        
        <div className="dashboard-card">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2>📋 Your Grievances</h2>
              <p>Track and manage all your submitted grievances</p>
            </div>
            
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center">
                <label className="me-2 fw-semibold">
                  🔍 Search:
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search grievances..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ minWidth: '250px' }}
                />
              </div>
              
              <Link 
                to="/newgrievance" 
                className="dashboard-btn"
              >
                ➕ Generate New Grievance
              </Link>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-table">
            <table className="table table-hover" style={{ marginBottom: 0 }}>
              <thead className="dashboard-table-header">
                <tr>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialLoading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      <div className="d-flex flex-column align-items-center">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <div className="mt-2">Loading your grievances...</div>
                      </div>
                    </td>
                  </tr>
                ) : filteredGrievances.length > 0 ? (
                  filteredGrievances.map((grievance) => (
                    <React.Fragment key={grievance.id}>
                      <tr 
                        className="dashboard-table-row" 
                        onClick={() => toggleDetails(grievance.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ fontWeight: '500', color: '#6f42c1' }}>{grievance.title}</td>
                        <td>
                          <span style={{
                            backgroundColor: grievance.priority === 'high' ? '#f8d7da' : 
                                           grievance.priority === 'medium' ? '#fff3cd' : '#d1ecf1',
                            color: grievance.priority === 'high' ? '#721c24' : 
                                   grievance.priority === 'medium' ? '#856404' : '#0c5460',
                            padding: '5px 10px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '500'
                          }}>
                            {grievance.priority}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            backgroundColor: grievance.status === 'Resolved' ? '#d4edda' : 
                                           grievance.status === 'In Progress' ? '#cce7ff' : '#f8d7da',
                            color: grievance.status === 'Resolved' ? '#155724' : 
                                   grievance.status === 'In Progress' ? '#0c5460' : '#721c24',
                            padding: '5px 10px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '500'
                          }}>
                            {grievance.status}
                          </span>
                        </td>
                        <td>{new Date(grievance.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="d-flex gap-2">
                            <Link
                              to={`/feedback/${grievance.id}`}
                              className="dashboard-btn"
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.9rem'
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              📝 Feedback
                            </Link>
                            {grievance.message_count > 0 && (
                              <button
                                className="dashboard-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleMessages(grievance.id);
                                }}
                                style={{
                                  padding: '6px 12px',
                                  fontSize: '0.9rem'
                                }}
                                disabled={loading[grievance.id]}
                              >
                                {loading[grievance.id] ? '🔄 Loading...' : 
                                 showMessages[grievance.id] ? '👁️ Hide Messages' : '✉️ View Messages'} ({grievance.message_count})
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {showDetails[grievance.id] && (
                        <tr>
                          <td colSpan="5" style={{ padding: 0 }}>
                            <div style={{
                              border: '1px solid #4e73df',
                              borderRadius: '8px',
                              padding: '20px',
                              backgroundColor: '#f8f9ff',
                              margin: '15px',
                              boxShadow: '0 4px 12px rgba(78, 115, 223, 0.2)'
                            }}>
                              <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                marginBottom: '15px'
                              }}>
                                <h6 style={{ 
                                  color: '#4e73df', 
                                  margin: 0,
                                  fontWeight: '600'
                                }}>
                                  📋 Grievance Details
                                </h6>
                                <button
                                  onClick={() => toggleDetails(grievance.id)}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#4e73df',
                                    cursor: 'pointer',
                                    fontSize: '1.2rem'
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                              <div style={{
                                marginBottom: '20px',
                                padding: '15px',
                                backgroundColor: 'white',
                                borderRadius: '8px',
                                border: '1px solid #ddd'
                              }}>
                                <h6 style={{ 
                                  color: '#4e73df', 
                                  marginBottom: '10px',
                                  fontWeight: '600'
                                }}>
                                  {grievance.title}
                                </h6>
                                <div style={{ 
                                  color: '#333',
                                  lineHeight: '1.5',
                                  whiteSpace: 'pre-wrap'
                                }}>
                                  {grievance.description}
                                </div>
                                {grievance.image && (
                                  <div style={{ marginTop: '15px' }}>
                                    <h6 style={{ 
                                      color: '#4e73df', 
                                      marginBottom: '10px',
                                      fontWeight: '600'
                                    }}>
                                      Attachment:
                                    </h6>
                                    <img 
                                      src={`http://localhost:5000/${grievance.image}`} 
                                      alt="Grievance attachment" 
                                      style={{ 
                                        maxWidth: '100%', 
                                        maxHeight: '200px',
                                        borderRadius: '5px',
                                        border: '1px solid #ddd'
                                      }} 
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                      {showMessages[grievance.id] && grievance.messages && (
                        <tr>
                          <td colSpan="5" style={{ padding: 0 }}>
                            <div style={{
                              border: '1px solid #36b9cc',
                              borderRadius: '8px',
                              padding: '20px',
                              backgroundColor: '#f0f8ff',
                              margin: '15px',
                              boxShadow: '0 4px 12px rgba(54, 185, 204, 0.2)'
                            }}>
                              <h6 style={{ 
                                color: '#36b9cc', 
                                borderBottom: '2px solid #36b9cc',
                                paddingBottom: '10px',
                                marginBottom: '15px',
                                fontWeight: '600'
                              }}>
                                📋 Your Grievance Details:
                              </h6>
                              <div style={{
                                marginBottom: '20px',
                                padding: '15px',
                                backgroundColor: 'white',
                                borderRadius: '8px',
                                border: '1px solid #ddd'
                              }}>
                                <h6 style={{ 
                                  color: '#4e73df', 
                                  marginBottom: '10px',
                                  fontWeight: '600'
                                }}>
                                  {grievance.title}
                                </h6>
                                <div style={{ 
                                  color: '#333',
                                  lineHeight: '1.5',
                                  whiteSpace: 'pre-wrap'
                                }}>
                                  {grievance.description}
                                </div>
                                {grievance.image && (
                                  <div style={{ marginTop: '15px' }}>
                                    <h6 style={{ 
                                      color: '#4e73df', 
                                      marginBottom: '10px',
                                      fontWeight: '600'
                                    }}>
                                      Attachment:
                                    </h6>
                                    <img 
                                      src={`http://localhost:5000/${grievance.image}`} 
                                      alt="Grievance attachment" 
                                      style={{ 
                                        maxWidth: '100%', 
                                        maxHeight: '200px',
                                        borderRadius: '5px',
                                        border: '1px solid #ddd'
                                      }} 
                                    />
                                  </div>
                                )}
                              </div>
                              
                              <h6 style={{ 
                                color: '#36b9cc', 
                                borderBottom: '2px solid #36b9cc',
                                paddingBottom: '10px',
                                marginBottom: '15px',
                                fontWeight: '600'
                              }}>
                                📨 Conversation History:
                              </h6>
                              {grievance.messages.length > 0 ? (
                                <>
                                  {grievance.messages.map((msg) => (
                                    <div key={msg.id} style={{
                                      marginBottom: '15px',
                                      padding: '15px',
                                      backgroundColor: msg.type === 'staff' ? 'white' : '#e8f4fc',
                                      borderRadius: '8px',
                                      borderLeft: `4px solid ${msg.type === 'staff' ? '#36b9cc' : '#4e73df'}`,
                                      boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                    }}>
                                      <div style={{ 
                                        fontWeight: '600', 
                                        color: msg.type === 'staff' ? '#36b9cc' : '#4e73df',
                                        marginBottom: '5px'
                                      }}>
                                        {msg.sender} ({msg.type === 'staff' ? 'Staff' : 'You'})
                                      </div>
                                      <div style={{ 
                                        color: '#666',
                                        fontSize: '0.9rem',
                                        marginBottom: '10px'
                                      }}>
                                        {new Date(msg.created_at).toLocaleString()}
                                      </div>
                                      <div style={{ 
                                        color: '#333',
                                        lineHeight: '1.5'
                                      }}>
                                        {msg.message}
                                      </div>
                                    </div>
                                  ))}
                                  {/* Reply form */}
                                  <div style={{
                                    marginTop: '20px',
                                    padding: '15px',
                                    backgroundColor: '#e8f4fc',
                                    borderRadius: '8px',
                                    border: '1px solid #36b9cc'
                                  }}>
                                    <h6 style={{ 
                                      color: '#4e73df', 
                                      marginBottom: '10px',
                                      fontWeight: '600'
                                    }}>
                                      💬 Reply to Staff:
                                    </h6>
                                    <textarea
                                      value={replyText[grievance.id] || ''}
                                      onChange={(e) => handleReplyChange(grievance.id, e.target.value)}
                                      placeholder="Type your reply here..."
                                      style={{
                                        width: '100%',
                                        minHeight: '80px',
                                        padding: '10px',
                                        borderRadius: '5px',
                                        border: '1px solid #ccc',
                                        fontSize: '0.9rem',
                                        marginBottom: '10px',
                                        fontFamily: 'inherit'
                                      }}
                                    />
                                    <button
                                      className="dashboard-btn"
                                      onClick={() => sendReply(grievance.id)}
                                      style={{
                                        padding: '8px 15px',
                                        fontSize: '0.9rem'
                                      }}
                                      disabled={loading[`reply_${grievance.id}`]}
                                    >
                                      {loading[`reply_${grievance.id}`] ? '🔄 Sending...' : '📤 Send Reply'}
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <p>No messages yet.</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      <h4>📭 No grievances found</h4>
                      <p>You haven't submitted any grievances yet.</p>
                      <Link to="/newgrievance" className="dashboard-btn">
                        Submit Your First Grievance
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;