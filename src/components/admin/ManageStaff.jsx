import React, { useState, useEffect } from "react";
import Navbar from "../shared/Navbar";
import Sidebar from "./Sidebar";
import MobileManageStaff from "./MobileManageStaff";
import "./MobileAdmin.css";

const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [grievanceTypes, setGrievanceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentStaff, setCurrentStaff] = useState({
    id: null,
    name: "",
    username: "",
    password: "",
    grievance_type_id: "",
  });
  const [message, setMessage] = useState("");

  // Fetch all staff
  const fetchStaff = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/staff");
      const data = await response.json();
      setStaff(data || []);
    } catch (error) {
      console.error("Error fetching staff:", error);
      setMessage("Failed to fetch staff");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all grievance types
  const fetchGrievanceTypes = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/fetchgrievancetypes");
      const data = await response.json();
      setGrievanceTypes(data.result || []);
    } catch (error) {
      console.error("Error fetching grievance types:", error);
    }
  };

  useEffect(() => {
    fetchStaff();
    fetchGrievanceTypes();
  }, []);

  // Handle create/update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !currentStaff.name.trim() ||
      !currentStaff.username.trim() ||
      !currentStaff.password.trim() ||
      !currentStaff.grievance_type_id
    ) {
      setMessage("All fields are required");
      return;
    }

    try {
      const url = editMode
        ? `http://localhost:5000/api/staff/${currentStaff.id}`
        : "http://localhost:5000/api/staff/create";

      const method = editMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentStaff),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(editMode ? "Updated successfully!" : "Created successfully!");
        setShowModal(false);
        setCurrentStaff({
          id: null,
          name: "",
          username: "",
          password: "",
          grievance_type_id: "",
        });
        fetchStaff();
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
    if (!window.confirm("Are you sure you want to delete this staff member?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/staff/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Deleted successfully!");
        fetchStaff();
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
    setCurrentStaff({
      id: null,
      name: "",
      username: "",
      password: "",
      grievance_type_id: "",
    });
    setShowModal(true);
    setMessage("");
  };

  // Open modal for edit
  const handleEdit = (staffMember) => {
    setEditMode(true);
    setCurrentStaff({
      id: staffMember.id,
      name: staffMember.name,
      username: staffMember.username,
      password: staffMember.password,
      grievance_type_id: staffMember.grievance_type_id,
    });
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
              borderBottom: '3px solid #4e73df',
              marginBottom: '25px'
            }}>
              <h2 style={{ 
                color: '#4e73df',
                fontWeight: '700',
                fontSize: '2rem'
              }}>
                👥 Manage Staff
              </h2>
              <button 
                className="btn" 
                onClick={handleCreate}
                style={{
                  background: 'linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontWeight: '600',
                  boxShadow: '0 3px 10px rgba(78, 115, 223, 0.3)'
                }}
              >
                + Create New Staff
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
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <div className="mt-2">Loading staff members...</div>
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
                    background: 'linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)',
                    color: 'white'
                  }}>
                    <tr>
                      <th style={{ padding: '15px', fontWeight: '600' }}>ID</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Name</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Username</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Grievance Type</th>
                      <th style={{ padding: '15px', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.length > 0 ? (
                      staff.map((staffMember) => (
                        <tr key={staffMember.id} style={{
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.closest('tr').style.backgroundColor = '#f8f9ff'}
                        onMouseLeave={(e) => e.target.closest('tr').style.backgroundColor = 'white'}
                        >
                          <td style={{ padding: '15px', fontWeight: '500' }}>{staffMember.id}</td>
                          <td style={{ padding: '15px', color: '#4e73df', fontWeight: '600' }}>{staffMember.name}</td>
                          <td style={{ padding: '15px' }}>{staffMember.username}</td>
                          <td style={{ padding: '15px' }}>{staffMember.grievance_type_name}</td>
                          <td style={{ padding: '15px' }}>
                            <button
                              className="btn btn-sm me-2"
                              onClick={() => handleEdit(staffMember)}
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
                              onClick={() => handleDelete(staffMember.id)}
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
                        <td colSpan="5" className="text-center py-5">
                          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>👥</div>
                          <h4 style={{ color: '#6c757d', fontWeight: '600' }}>No staff members found</h4>
                          <p className="mt-2" style={{ color: '#adb5bd' }}>Get started by creating a new staff member.</p>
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
        <MobileManageStaff 
          staff={staff}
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
                background: 'linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)',
                color: 'white',
                borderRadius: '15px 15px 0 0',
                border: 'none'
              }}>
                <h5 className="modal-title" style={{ fontWeight: '600' }}>
                  {editMode ? "✏️ Edit Staff" : "👥 Create Staff"}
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
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentStaff.name}
                      onChange={(e) =>
                        setCurrentStaff({ ...currentStaff, name: e.target.value })
                      }
                      placeholder="Enter full name"
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Username</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentStaff.username}
                      onChange={(e) =>
                        setCurrentStaff({ ...currentStaff, username: e.target.value })
                      }
                      placeholder="Enter username"
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={currentStaff.password}
                      onChange={(e) =>
                        setCurrentStaff({ ...currentStaff, password: e.target.value })
                      }
                      placeholder="Enter password"
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ fontWeight: '500', color: '#333' }}>Grievance Type</label>
                    <select
                      className="form-select"
                      value={currentStaff.grievance_type_id}
                      onChange={(e) =>
                        setCurrentStaff({ ...currentStaff, grievance_type_id: e.target.value })
                      }
                      style={{
                        borderRadius: '8px',
                        padding: '12px',
                        border: '2px solid #e3e6f0'
                      }}
                    >
                      <option value="">Select grievance type</option>
                      {grievanceTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>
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
                      background: 'linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 20px',
                      fontWeight: '600',
                      boxShadow: '0 3px 10px rgba(78, 115, 223, 0.3)'
                    }}
                  >
                    {editMode ? "Update Staff" : "Create Staff"}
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

export default ManageStaff;