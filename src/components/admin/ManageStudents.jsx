import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../shared/Navbar";
import Sidebar from "./Sidebar";
import MobileManageStudents from "./MobileManageStudents";
import "./MobileAdmin.css";

const defaultStudent = {
  id: null,
  username: "",
  password: "",
  name: "",
  class_id: "",
  email: "",
  mobile: "",
  address: "",
};

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(defaultStudent);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/students");
      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching students:", error);
      setMessage("Failed to fetch students");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/allClasses");
      if (!response.ok) {
        throw new Error("Failed to fetch classes");
      }
      const data = await response.json();
      setClasses(data.result || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      setClasses([]);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const filteredStudents = useMemo(() => {
    if (!searchTerm) return students;
    const term = searchTerm.toLowerCase();
    return students.filter((student) => {
      return (
        student.name?.toLowerCase().includes(term) ||
        student.username?.toLowerCase().includes(term) ||
        student.email?.toLowerCase().includes(term) ||
        student.class_name?.toLowerCase().includes(term)
      );
    });
  }, [students, searchTerm]);

  const handleCreate = () => {
    setEditMode(false);
    setCurrentStudent(defaultStudent);
    setShowModal(true);
    setMessage("");
  };

  const handleEdit = (student) => {
    setEditMode(true);
    setCurrentStudent({
      id: student.id,
      username: student.username || "",
      password: student.password || "",
      name: student.name || "",
      class_id: student.class_id || "",
      email: student.email || "",
      mobile: student.mobile || "",
      address: student.address || "",
    });
    setShowModal(true);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) {
      return;
    }
    try {
      const response = await fetch(`http://localhost:5000/students/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (response.ok) {
        setMessage("Deleted successfully!");
        fetchStudents();
      } else {
        setMessage(data.message || "Delete failed");
      }
    } catch (error) {
      console.error("Error deleting student:", error);
      setMessage("Delete failed. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !currentStudent.username.trim() ||
      !currentStudent.password.trim() ||
      !currentStudent.name.trim() ||
      !currentStudent.class_id ||
      !currentStudent.email.trim()
    ) {
      setMessage("Required fields: username, password, name, class, email");
      return;
    }
    try {
      const url = editMode
        ? `http://localhost:5000/students/${currentStudent.id}`
        : "http://localhost:5000/api/student/register";
      const method = editMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...currentStudent,
          class_id: Number(currentStudent.class_id),
        }),
      });
      const data = await response.json();

      if (response.ok) {
        setMessage(editMode ? "Updated successfully!" : "Created successfully!");
        setShowModal(false);
        setCurrentStudent(defaultStudent);
        fetchStudents();
      } else {
        setMessage(data.message || data.error || "Operation failed");
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage("Operation failed. Please try again.");
    }
  };

  const getClassName = (id) => {
    const cls = classes.find((item) => item.id === id);
    return cls ? cls.name : "N/A";
  };

  return (
    <div>
      <Navbar role="admin" />

      <div className="d-none d-md-block">
        <div className="d-flex">
          <div className="desktop-sidebar open">
            <Sidebar />
          </div>
          <div className="container mt-4 content-inner">
            <div
              className="d-flex justify-content-between align-items-center mb-4"
              style={{
                paddingBottom: "15px",
                borderBottom: "3px solid #4e73df",
              }}
            >
              <h2
                style={{
                  color: "#4e73df",
                  fontWeight: "700",
                  fontSize: "2rem",
                }}
              >
                🎓 Manage Students
              </h2>
              <button
                className="btn"
                onClick={handleCreate}
                style={{
                  background: "linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 20px",
                  fontWeight: "600",
                  boxShadow: "0 3px 10px rgba(78, 115, 223, 0.3)",
                }}
              >
                + Create Student
              </button>
            </div>

            <div className="mb-4 d-flex align-items-center gap-3 flex-wrap">
              <label className="fw-semibold mb-0">🔍 Search:</label>
              <input
                type="text"
                className="form-control"
                style={{ maxWidth: "320px" }}
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {message && (
              <div
                className={`alert ${
                  message.toLowerCase().includes("fail") ? "alert-danger" : "alert-success"
                }`}
              >
                {message}
              </div>
            )}

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <div className="mt-2">Loading students...</div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: "white",
                  borderRadius: "12px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
                  border: "1px solid #e3e6f0",
                }}
              >
                <table className="table table-hover mb-0">
                  <thead
                    style={{
                      background: "linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)",
                      color: "white",
                    }}
                  >
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Class</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <tr key={student.id}>
                          <td>{student.id}</td>
                          <td style={{ color: "#4e73df", fontWeight: 600 }}>{student.name}</td>
                          <td>{student.username}</td>
                          <td>{student.email}</td>
                          <td>
                            <span
                              style={{
                                backgroundColor: "#e8f5e9",
                                color: "#2e7d32",
                                padding: "4px 12px",
                                borderRadius: "20px",
                                fontSize: "0.85rem",
                                fontWeight: 600,
                              }}
                            >
                              {student.class_name || getClassName(student.class_id)}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm me-2"
                              onClick={() => handleEdit(student)}
                              style={{
                                background: "linear-gradient(135deg, #fdb813 0%, #fda506 100%)",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                padding: "6px 12px",
                                fontWeight: "600",
                              }}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn btn-sm"
                              onClick={() => handleDelete(student.id)}
                              style={{
                                background: "linear-gradient(135deg, #e74a3b 0%, #c0392b 100%)",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                padding: "6px 12px",
                                fontWeight: "600",
                              }}
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <div style={{ fontSize: "4rem", marginBottom: "20px" }}>🎓</div>
                          <h4 style={{ color: "#6c757d", fontWeight: "600" }}>No students found</h4>
                          <p className="mt-2" style={{ color: "#adb5bd" }}>
                            Create a student to get started.
                          </p>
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

      <div className="d-md-none">
        <MobileManageStudents
          students={filteredStudents}
          classes={classes}
          loading={loading}
          message={message}
          handleCreate={handleCreate}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
      </div>

      {showModal && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div
                className="modal-header"
                style={{
                  background: "linear-gradient(90deg, #4e73df 0%, #2e59d9 100%)",
                  color: "white",
                }}
              >
                <h5 className="modal-title">{editMode ? "Edit Student" : "Create Student"}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  style={{ filter: "invert(1)" }}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentStudent.name}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, name: e.target.value })
                      }
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentStudent.username}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, username: e.target.value })
                      }
                      placeholder="Enter username"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={currentStudent.password}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, password: e.target.value })
                      }
                      placeholder="Enter password"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={currentStudent.email}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, email: e.target.value })
                      }
                      placeholder="Enter email"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Class</label>
                    <select
                      className="form-select"
                      value={currentStudent.class_id}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, class_id: e.target.value })
                      }
                    >
                      <option value="">Select class</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Mobile (optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentStudent.mobile}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, mobile: e.target.value })
                      }
                      placeholder="Enter mobile"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Address (optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={currentStudent.address}
                      onChange={(e) =>
                        setCurrentStudent({ ...currentStudent, address: e.target.value })
                      }
                      placeholder="Enter address"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                      background: "linear-gradient(135deg, #4e73df 0%, #2e59d9 100%)",
                      border: "none",
                    }}
                  >
                    {editMode ? "Update" : "Create"}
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

export default ManageStudents;