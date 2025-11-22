import React, { useState, useEffect } from "react";
import Navbar from "../shared/Navbar";
import Sidebar from "./Sidebar";
import MobileManageClasses from "./MobileManageClasses";
import "./MobileAdmin.css";

const ManageClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentClass, setCurrentClass] = useState({ id: null, name: "", description: "" });
  const [message, setMessage] = useState("");

  // Fetch all classes
  const fetchClasses = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/allClasses");
      const data = await response.json();
      setClasses(data.result || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      setMessage("Failed to fetch classes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Handle create/update
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentClass.name.trim() || !currentClass.description.trim()) {
      setMessage("All fields are required");
      return;
    }

    try {
      const url = editMode
        ? `http://localhost:5000/api/classes/${currentClass.id}`
        : "http://localhost:5000/api/createClass";
      
      const method = editMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: currentClass.name, description: currentClass.description }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(editMode ? "Updated successfully!" : "Created successfully!");
        setShowModal(false);
        setCurrentClass({ id: null, name: "", description: "" });
        fetchClasses();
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
    if (!window.confirm("Are you sure you want to delete this class?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/classes/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Deleted successfully!");
        fetchClasses();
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
    setCurrentClass({ id: null, name: "", description: "" });
    setShowModal(true);
    setMessage("");
  };

  // Open modal for edit
  const handleEdit = (classItem) => {
    setEditMode(true);
    setCurrentClass({ id: classItem.id, name: classItem.name, description: classItem.description });
    setShowModal(true);
    setMessage("");
  };

  return (
    <div>
      <Navbar role="admin" />
      {/* Desktop version */}
      <div className="d-none d-md-block">
        <div className="d-flex">
          <Sidebar />
          <div className="container mt-4" style={{ marginLeft: "250px" }}>
            <div className="d-flex justify-content-between align-items-center mb-4" style={{ 
              paddingBottom: '15px', 
              borderBottom: '3px solid #36b9cc',
              marginBottom: '25px'
            }}>
              <h2 style={{ 
                color: '#36b9cc',
                fontWeight: '700',
                fontSize: '2rem'
              }}>
                🏫 Manage Classes/Semesters
              </h2>
              <button 
                className="btn" 
                onClick={handleCreate}
                style={{
                  background: 'linear-gradient(135deg, #36b9cc 0%, #258391 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontWeight: '600',
                  boxShadow: '0 3px 10px rgba(54, 185, 204, 0.3)'
                }}
              >
                + Create New Class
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
                <div className="spinner-border text-info" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <div className="mt-2">Loading classes...</div>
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
                    background: 'linear-gradient(90deg, #36b9cc 0%, #258391 100%)',
                    color: 'white'
                  }}>
                    <tr>
                      <th style={{ padding: '15px', fontWeight: '600' }}>ID</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Name</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Description</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.length > 0 ? (
                      classes.map((classItem) => (
                        <tr key={classItem.id} style={{
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.closest('tr').style.backgroundColor = '#f8f9ff'}
                        onMouseLeave={(e) => e.target.closest('tr').style.backgroundColor = 'white'}
                        >
                          <td style={{ padding: '15px', fontWeight: '500' }}>{classItem.id}</td>
                          <td style={{ padding: '15px', color: '#36b9cc', fontWeight: '600' }}>{classItem.name}</td>
                          <td style={{ padding: '15px' }}>{classItem.description}</td>
                          <td style={{ padding: '15px' }}>
                            <button
                              className="btn btn-sm me-2"
                              onClick={() => handleEdit(classItem)}
                              style={{
                                background: 'linear-gradient(135deg, #fdb813 0%, #fda506 100%)',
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
                              onClick={() => handleDelete(classItem.id)}
                              style={{
                                background: 'linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)',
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
                        <td colSpan="4" className="text-center py-5" style={{ color: '#6c757d' }}>
                          <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🏫</div>
                          <div style={{ fontSize: '1.2rem', fontWeight: '500' }}>No classes found</div>
                          <div className="mt-2">Click "Create New Class" to add your first class</div>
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
        <MobileManageClasses 
          classes={classes}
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
                background: 'linear-gradient(90deg, #36b9cc 0%, #258391 100%)',
                color: 'white',
                borderRadius: '15px 15px 0 0',
                border: 'none'
              }}>
                <h5 className="modal-title" style={{ fontWeight: '600' }}>
                  {editMode ? "✏️ Edit Class" : "🏫 Create Class"}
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
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Class Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentClass.name}
                      onChange={(e) =>
                        setCurrentClass({ ...currentClass, name: e.target.value })
                      }
                      placeholder="Enter class name"
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Description</label>
                    <textarea
                      className="form-control"
                      value={currentClass.description}
                      onChange={(e) =>
                        setCurrentClass({ ...currentClass, description: e.target.value })
                      }
                      placeholder="Enter description"
                      rows="3"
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
                      background: 'linear-gradient(135deg, #36b9cc 0%, #258391 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 20px',
                      fontWeight: '600',
                      boxShadow: '0 3px 10px rgba(54, 185, 204, 0.3)'
                    }}
                  >
                    {editMode ? "Update Class" : "Create Class"}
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

export default ManageClasses;