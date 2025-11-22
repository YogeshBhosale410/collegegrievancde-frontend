import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const GrivResolve = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("Resolved");
  const [message, setMessage] = useState("");
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchGrievance = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/getGrievanceDetails/${id}`
        );
        if (!response.ok) throw new Error("Could not fetch grievance details");
        const data = await response.json();
        setGrievance(data);
      } catch (error) {
        setError("Could not fetch grievance details");
      } finally {
        setLoading(false);
      }
    };
    
    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/grievances/${id}/conversation`
        );
        
        if (!response.ok) {
          // Fallback to old messages endpoint if conversation endpoint is not available
          const fallbackResponse = await fetch(
            `http://localhost:5000/api/grievances/${id}/messages`
          );
          
          if (!fallbackResponse.ok) throw new Error("Could not fetch messages");
          const data = await fallbackResponse.json();
          if (data.success) {
            setMessages(data.messages);
          }
          return;
        }
        
        const data = await response.json();
        if (data.success) {
          setMessages(data.messages);
        }
      } catch (error) {
        console.error("Error fetching conversation:", error);
        // Try fallback
        try {
          const fallbackResponse = await fetch(
            `http://localhost:5000/api/grievances/${id}/messages`
          );
          if (fallbackResponse.ok) {
            const data = await fallbackResponse.json();
            if (data.success) {
              setMessages(data.messages);
            }
          }
        } catch (fallbackError) {
          console.error("Error fetching fallback messages:", fallbackError);
        }
      }
    };
    
    fetchGrievance();
    fetchMessages();
  }, [id]);

  const handleStatusUpdate = async () => {
    try {
      const resolvedBy = localStorage.getItem("username"); // Retrieve the logged-in staff username
      if (!resolvedBy) {
        alert("Staff username not found. Please log in again.");
        return;
      }
  
      const response = await fetch(
        `http://localhost:5000/api/updateGrievanceStatus/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, resolved_by: resolvedBy }), // Pass the username as resolved_by
        }
      );
  
      const data = await response.json();
      
      if (response.ok && data.success) {
        alert("Grievance status updated successfully!");
        // Refresh the page to show updated status
        window.location.reload();
      } else {
        throw new Error(data.message || "Failed to update grievance status");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating grievance status: " + error.message);
    }
  };
  
  const handleSendMessage = async () => {
    try {
      const staffId = JSON.parse(atob(localStorage.getItem("token").split(".")[1])).uid;
      
      const response = await fetch(
        `http://localhost:5000/api/staff/message`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            grievance_id: id, 
            staff_id: staffId, 
            message 
          }),
        }
      );
  
      const data = await response.json();
      
      if (response.ok && data.success) {
        alert("Message sent successfully!");
        setMessage("");
        setShowMessageForm(false);
        // Refresh conversation
        const resp = await fetch(`http://localhost:5000/api/grievances/${id}/conversation`);
        const msgData = await resp.json();
        if (msgData.success) {
          setMessages(msgData.messages);
        }
      } else {
        throw new Error(data.message || "Failed to send message");
      }
    } catch (error) {
      console.error(error);
      alert("Error sending message: " + error.message);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this message? This action cannot be undone.");
    if (!confirmDelete) {
      return;
    }
    
    try {
      const response = await fetch(
        `http://localhost:5000/api/staff/message/${messageId}`,
        {
          method: "DELETE",
        }
      );
  
      const data = await response.json();
      
      if (response.ok && data.success) {
        alert("Message deleted successfully!");
        // Refresh conversation
        const resp = await fetch(`http://localhost:5000/api/grievances/${id}/conversation`);
        const msgData = await resp.json();
        if (msgData.success) {
          setMessages(msgData.messages);
        }
      } else {
        throw new Error(data.message || "Failed to delete message");
      }
    } catch (error) {
      console.error(error);
      alert("Error deleting message: " + error.message);
    }
  };

  if (loading) return (
    <div style={{ 
      width: '100%', 
      padding: '20px', 
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7f4 100%)',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <div className="mt-2">Loading grievance details...</div>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={{ 
      width: '100%', 
      padding: '20px', 
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7f4 100%)',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div className="alert alert-danger" style={{ borderRadius: '8px' }}>
        {error}
      </div>
    </div>
  );
   
  const handleLogout = () => {
    navigate("/");
  }
  
  return (
    <div style={{ 
      width: '100%', 
      padding: '20px', 
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7f4 100%)',
      minHeight: '100vh'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '25px', 
        width: '100%',
        padding: '20px',
        background: 'linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)',
        borderRadius: '12px',
        color: 'white',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
      }}> 
        <h1 style={{ 
          margin: 0,
          fontWeight: '700',
          fontSize: '2.2rem'
        }}>
          📋 Grievance Details
        </h1>
        <button 
          onClick={handleLogout}
          style={{ 
            padding: '12px 25px', 
            background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)',
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer',
            fontWeight: '600',
            boxShadow: '0 3px 10px rgba(231, 74, 59, 0.3)',
            fontSize: '1.1rem'
          }}
        >
          🔒 Log Out
        </button>
      </div>
      
      {grievance ? (
        <div style={{ 
          width: '100%', 
          border: '1px solid #ddd', 
          borderRadius: '12px', 
          padding: '30px', 
          boxSizing: 'border-box', 
          backgroundColor: '#fff', 
          boxShadow: '0 6px 15px rgba(0,0,0,0.1)',
          marginBottom: '30px'
        }}>
          <div style={{ width: '100%' }}>
            <h2 style={{ 
              borderBottom: '2px solid #e3e6f0', 
              paddingBottom: '15px', 
              marginBottom: '25px',
              color: '#4e73df',
              fontWeight: '700'
            }}>
              {grievance.title}
            </h2>
            
            <div style={{ marginBottom: '30px', width: '100%' }}>
              <h4 style={{ 
                marginBottom: '15px',
                color: '#4e73df',
                borderBottom: '1px solid #e3e6f0',
                paddingBottom: '10px'
              }}>
                📝 Description:
              </h4>
              <div style={{ 
                border: '1px solid #ddd', 
                padding: '20px', 
                backgroundColor: '#f8f9fc', 
                borderRadius: '8px', 
                width: '100%', 
                boxSizing: 'border-box', 
                whiteSpace: 'pre-wrap',
                fontSize: '1.1rem',
                lineHeight: '1.6',
                color: '#5a5c69'
              }}>
                {grievance.description}
              </div>
            </div>
            
            <div style={{ 
              display: 'flex', 
              marginBottom: '30px', 
              width: '100%', 
              gap: '20px',
              flexWrap: 'wrap'
            }}>
              <div style={{ 
                flex: '1', 
                minWidth: '220px',
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px', 
                boxSizing: 'border-box',
                backgroundColor: '#fff',
                boxShadow: '0 3px 6px rgba(0,0,0,0.08)',
                borderLeft: '4px solid #36b9cc'
              }}>
                <h5 style={{ 
                  color: '#4e73df', 
                  margin: '0 0 15px 0',
                  fontSize: '1.1rem'
                }}>
                  📊 Status
                </h5>
                <p style={{ 
                  margin: 0, 
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#5a5c69'
                }}>
                  {grievance.status}
                </p>
              </div>
              <div style={{ 
                flex: '1', 
                minWidth: '220px',
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px', 
                boxSizing: 'border-box',
                backgroundColor: '#fff',
                boxShadow: '0 3px 6px rgba(0,0,0,0.08)',
                borderLeft: '4px solid #f6c23e'
              }}>
                <h5 style={{ 
                  color: '#4e73df', 
                  margin: '0 0 15px 0',
                  fontSize: '1.1rem'
                }}>
                  🚨 Priority
                </h5>
                <p style={{ 
                  margin: 0, 
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: grievance.priority?.toLowerCase() === 'high' && grievance.priority_set_by === 'Admin' 
                    ? '#dc3545' // Red for high priority set by admin
                    : grievance.priority?.toLowerCase() === 'high' 
                    ? '#ffc107' // Yellow for high priority set by student
                    : '#5a5c69' // Default color
                }}>
                  {grievance.priority}
                  {grievance.priority?.toLowerCase() === 'high' && grievance.priority_set_by === 'Admin' && (
                    <span style={{ 
                      fontSize: '1rem', 
                      marginLeft: '10px',
                      padding: '5px 10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      borderRadius: '15px'
                    }}>
                      by Admin
                    </span>
                  )}
                </p>
              </div>
              <div style={{ 
                flex: '1', 
                minWidth: '220px',
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px', 
                boxSizing: 'border-box',
                backgroundColor: '#fff',
                boxShadow: '0 3px 6px rgba(0,0,0,0.08)',
                borderLeft: '4px solid #1cc88a'
              }}>
                <h5 style={{ 
                  color: '#4e73df', 
                  margin: '0 0 15px 0',
                  fontSize: '1.1rem'
                }}>
                  📅 Created At
                </h5>
                <p style={{ 
                  margin: 0, 
                  fontSize: '1.1rem',
                  color: '#5a5c69',
                  fontWeight: '500'
                }}>
                  {new Date(grievance.created_at).toLocaleString()}
                </p>
              </div>
            </div>
            
            {grievance.image && (
              <div style={{ marginBottom: '30px', width: '100%' }}>
                <h4 style={{ 
                  marginBottom: '15px',
                  color: '#4e73df',
                  borderBottom: '1px solid #e3e6f0',
                  paddingBottom: '10px'
                }}>
                  🖼️ Image:
                </h4>
                <div style={{ textAlign: 'center', width: '100%' }}>
                  <img
                    src={`http://localhost:5000/${grievance.image}`}
                    alt="Grievance"
                    style={{ 
                      maxWidth: '100%', 
                      height: 'auto', 
                      maxHeight: '450px', 
                      borderRadius: '8px', 
                      boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                      border: '2px solid #eef2ff'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Messages Section */}
            <div style={{ marginBottom: '30px', width: '100%' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px',
                paddingBottom: '10px',
                borderBottom: '2px solid #e3e6f0'
              }}>
                <h3 style={{ 
                  margin: 0,
                  color: '#4e73df'
                }}>
                  📨 Conversation History
                </h3>
              </div>
              
              {messages.length > 0 ? (
                <div style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '8px', 
                  padding: '20px', 
                  width: '100%', 
                  boxSizing: 'border-box',
                  backgroundColor: '#f8f9fc'
                }}>
                  {messages.map((msg) => (
                    <div key={msg.id} style={{ 
                      marginBottom: '20px', 
                      padding: '20px', 
                      border: '1px solid #eee', 
                      borderRadius: '8px', 
                      backgroundColor: msg.type === 'staff' ? '#fff' : '#e8f4fc', 
                      width: '100%', 
                      boxSizing: 'border-box',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                      borderLeft: `4px solid ${msg.type === 'staff' ? '#36b9cc' : '#4e73df'}`
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start', 
                        marginBottom: '15px' 
                      }}>
                        <div>
                          <h5 style={{ 
                            margin: '0 0 5px 0',
                            color: msg.type === 'staff' ? '#36b9cc' : '#4e73df'
                          }}>
                            {msg.sender} ({msg.type === 'staff' ? 'Staff' : 'Student'})
                          </h5>
                          <small style={{ 
                            color: '#6c757d'
                          }}>
                            {new Date(msg.created_at).toLocaleString()}
                          </small>
                        </div>
                        {msg.type === 'staff' && (
                          <button 
                            onClick={() => handleDeleteMessage(msg.id)}
                            style={{ 
                              padding: '8px 15px', 
                              background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)',
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '6px', 
                              cursor: 'pointer',
                              fontWeight: '600',
                              boxShadow: '0 2px 5px rgba(231, 74, 59, 0.3)'
                            }}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                      <div style={{ width: '100%' }}>
                        <p style={{ 
                          margin: 0, 
                          whiteSpace: 'pre-wrap',
                          lineHeight: '1.6',
                          fontSize: '1.05rem'
                        }}>
                          {msg.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  padding: '25px', 
                  backgroundColor: '#e8f4f8', 
                  borderColor: '#bee5eb', 
                  color: '#0c5460', 
                  borderRadius: '8px', 
                  width: '100%', 
                  boxSizing: 'border-box',
                  textAlign: 'center',
                  fontSize: '1.1rem'
                }}>
                  No messages yet. Be the first to send a message!
                </div>
              )}
              
              <div style={{ marginTop: '25px', width: '100%' }}>
                {!showMessageForm ? (
                  <button 
                    onClick={() => setShowMessageForm(true)}
                    style={{ 
                      width: '100%', 
                      padding: '15px', 
                      background: 'linear-gradient(135deg, #36b9cc 0%, #258391 100%)',
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      boxShadow: '0 4px 10px rgba(54, 185, 204, 0.3)'
                    }}
                  >
                    ✍️ Write Message
                  </button>
                ) : (
                  <div style={{ 
                    border: '1px solid #ddd', 
                    padding: '25px', 
                    backgroundColor: '#f8f9fc', 
                    borderRadius: '8px', 
                    width: '100%', 
                    boxSizing: 'border-box'
                  }}>
                    <h4 style={{ 
                      marginBottom: '20px',
                      color: '#4e73df'
                    }}>
                      Write a Message
                    </h4>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Enter your message here..."
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        boxSizing: 'border-box', 
                        minHeight: '150px', 
                        borderRadius: '8px', 
                        border: '2px solid #e3e6f0',
                        fontSize: '1.05rem',
                        fontFamily: 'inherit'
                      }}
                    />
                    <div style={{ 
                      display: 'flex', 
                      gap: '15px', 
                      marginTop: '20px' 
                    }}>
                      <button 
                        onClick={handleSendMessage}
                        disabled={!message.trim()}
                        style={{ 
                          flex: 1, 
                          padding: '15px', 
                          background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)',
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '8px', 
                          cursor: message.trim() ? 'pointer' : 'not-allowed',
                          fontSize: '1.1rem',
                          fontWeight: '600',
                          boxShadow: '0 4px 10px rgba(28, 200, 138, 0.3)',
                          opacity: message.trim() ? 1 : 0.7
                        }}
                      >
                        📤 Send Message
                      </button>
                      <button 
                        onClick={() => setShowMessageForm(false)}
                        style={{ 
                          flex: 1, 
                          padding: '15px', 
                          background: '#6c757d',
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '8px', 
                          cursor: 'pointer',
                          fontSize: '1.1rem',
                          fontWeight: '600'
                        }}
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Update Status */}
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '25px', 
              backgroundColor: '#f8f9fc', 
              width: '100%', 
              boxSizing: 'border-box',
              boxShadow: '0 3px 6px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{ 
                marginBottom: '20px',
                color: '#4e73df'
              }}>
                🔄 Update Status
              </h3>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '10px',
                  fontWeight: '500',
                  color: '#333',
                  fontSize: '1.1rem'
                }}>
                  Select New Status:
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    boxSizing: 'border-box', 
                    borderRadius: '8px', 
                    border: '2px solid #e3e6f0',
                    fontSize: '1.05rem',
                    backgroundColor: 'white'
                  }}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <button
                onClick={handleStatusUpdate}
                style={{ 
                  width: '100%', 
                  padding: '15px', 
                  background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)',
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 10px rgba(28, 200, 138, 0.3)'
                }}
              >
                📈 Update Status
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ 
          padding: '30px', 
          backgroundColor: '#d1ecf1', 
          borderColor: '#bee5eb', 
          color: '#0c5460', 
          borderRadius: '8px', 
          width: '100%', 
          boxSizing: 'border-box',
          textAlign: 'center',
          fontSize: '1.2rem'
        }}>
          No grievance found
        </div>
      )}
    </div>
  );
};

export default GrivResolve;