import React, { useState, useEffect } from "react";
import Navbar from "../shared/Navbar";
import Sidebar from "./Sidebar";
import MobileManageGrievanceTypes from "./MobileManageGrievanceTypes";
import "./MobileAdmin.css";

const ManageGrievanceTypes = () => {
  const [grievanceTypes, setGrievanceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentType, setCurrentType] = useState({ id: null, name: "" });
  const [message, setMessage] = useState("");

  // Fetch all grievance types
  const fetchGrievanceTypes = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/fetchgrievancetypes");
      const data = await response.json();
      setGrievanceTypes(data.result || []);
    } catch (error) {
      console.error("Error fetching grievance types:", error);
      setMessage("Failed to fetch grievance types");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievanceTypes();
  }, []);

  // Handle create/update
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentType.name.trim()) {
      setMessage("Grievance type name is required");
      return;
    }

    try {
      const url = editMode
        ? `http://localhost:5000/api/grievance-types/${currentType.id}`
        : "http://localhost:5000/api/grievance-types";
      
      const method = editMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: currentType.name }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(editMode ? "Updated successfully!" : "Created successfully!");
        setShowModal(false);
        setCurrentType({ id: null, name: "" });
        fetchGrievanceTypes();
      } else {
        setMessage(data.error || "Operation failed");
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage("Operation failed. Please try again.");
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this grievance type?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/grievance-types/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Deleted successfully!");
        fetchGrievanceTypes();
      } else {
        setMessage(data.error || "Delete failed");
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage("Delete failed. Please try again.");
    }
  };

  // Open modal for create
  const handleCreate = () => {
    setEditMode(false);
    setCurrentType({ id: null, name: "" });
    setShowModal(true);
    setMessage("");
  };

  // Open modal for edit
  const handleEdit = (type) => {
    setEditMode(true);
    setCurrentType({ id: type.id, name: type.name });
    setShowModal(true);
    setMessage("");
  };

  return (
    <div>
      <Navbar role="admin" />
      {/* Desktop version */}
      <div className="d-none d-md-block">
        <div className="d-flex">
          <div className="desktop-sidebar open">
            <Sidebar />
          </div>
          <div className="container mt-4 content-inner">
            <div className="d-flex justify-content-between align-items-center mb-4" style={{ 
              paddingBottom: '15px', 
              borderBottom: '3px solid #f6c23e',
              marginBottom: '25px'
            }}>
              <h2 style={{ 
                color: '#f6c23e',
                fontWeight: '700',
                fontSize: '2rem'
              }}>
                📋 Manage Grievance Types
              </h2>
              <button 
                className="btn" 
                onClick={handleCreate}
                style={{
                  background: 'linear-gradient(135deg,rgb(243, 195, 73) 0%, #dda20a 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontWeight: '600',
                  boxShadow: '0 3px 10px rgba(246, 194, 62, 0.3)'
                }}
              >
                + Create New Type
              </button>
            </div>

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
                  marginBottom: '20px'
                }}
              >
                {message}
              </div>
            )}

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <div className="mt-2">Loading grievance types...</div>
              </div>
            ) : (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                overflow: 'hidden',
                border: '1px solid #e3e6f0'
              }}>
                <table className="table table-hover">
                  <thead style={{ 
                    background: 'linear-gradient(90deg,rgb(36, 29, 10) 0%, #dda20a 100%)',
                    color: 'white'
                  }}>
                    <tr>
                      <th style={{ padding: '15px', fontWeight: '600' }}>ID</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Name</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grievanceTypes.length > 0 ? (
                      grievanceTypes.map((type) => (
                        <tr key={type.id} style={{
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.closest('tr').style.backgroundColor = '#f8f9ff'}
                        onMouseLeave={(e) => e.target.closest('tr').style.backgroundColor = 'white'}
                        >
                          <td style={{ padding: '15px', fontWeight: '500' }}>{type.id}</td>
                          <td style={{ padding: '15px', color: '#f6c23e', fontWeight: '600' }}>{type.name}</td>
                          <td style={{ padding: '15px' }}>
                            <button
                              className="btn btn-sm me-2"
                              onClick={() => handleEdit(type)}
                              style={{
                                background: 'linear-gradient(135deg,rgb(112, 95, 57) 0%, #fda506 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontWeight: '600',
                                boxShadow: '0 2px 5px rgba(253, 184, 19, 0.3)'
                              }}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn btn-sm"
                              onClick={() => handleDelete(type.id)}
                              style={{
                                background: 'linear-gradient(135deg,rgb(26, 10, 8) 0%, #c0392b 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontWeight: '600',
                                boxShadow: '0 2px 5px rgba(231, 74, 59, 0.3)'
                              }}
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="text-center py-5" style={{ color: '#6c757d' }}>
                          <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
                          <div style={{ fontSize: '1.2rem', fontWeight: '500' }}>No grievance types found</div>
                          <div className="mt-2">Click "Create New Type" to add your first grievance type</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile version */}
      <div className="d-md-none">
        <MobileManageGrievanceTypes 
          grievanceTypes={grievanceTypes}
          loading={loading}
          message={message}
          handleCreate={handleCreate}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: 'blur(5px)' }}
        >
          <div className="modal-dialog">
            <div className="modal-content" style={{ 
              borderRadius: '15px',
              border: 'none',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
            }}>
              <div className="modal-header" style={{ 
                background: 'linear-gradient(90deg, #f6c23e 0%, #dda20a 100%)',
                color: 'white',
                borderRadius: '15px 15px 0 0',
                border: 'none'
              }}>
                <h5 className="modal-title" style={{ fontWeight: '600' }}>
                  {editMode ? "✏️ Edit Grievance Type" : "📋 Create Grievance Type"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  style={{ filter: 'invert(1)' }}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body" style={{ padding: '25px' }}>
                  <div className="mb-3">
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Grievance Type Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentType.name}
                      onChange={(e) =>
                        setCurrentType({ ...currentType, name: e.target.value })
                      }
                      placeholder="Enter grievance type name"
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    />
                  </div>
                </div>
                <div className="modal-footer" style={{ 
                  borderTop: '1px solid #e3e6f0',
                  padding: '20px'
                }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setShowModal(false)}
                    style={{
                      background: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 20px',
                      fontWeight: '600'
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn"
                    style={{
                      background: 'linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 20px',
                      fontWeight: '600',
                      boxShadow: '0 3px 10px rgba(246, 194, 62, 0.3)'
                    }}
                  >
                    {editMode ? "Update Type" : "Create Type"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageGrievanceTypes;