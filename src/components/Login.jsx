import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      console.log("Attempting to login with:", { username: adminUsername, password: adminPassword });
      
      const response = await fetch("https://collegegrievance-backend.vercel.app/api/admin/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: adminUsername,
          password: adminPassword,
        }),
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Admin Login Error:", errorData);
        alert("Admin login failed: " + (errorData.message || "Unknown error"));
        return;
      }

      const data = await response.json();
      console.log("Admin Login Success:", data);
      localStorage.setItem("token", data.token);

      navigate("/admindashboard", {
        state: { username: adminUsername, role: data.role },
      });
    } catch (error) {
      console.error("Error:", error);
      alert("Invalid admin credentials or server error! Check console for details.");
    }
  };

  return (
    <div className="admin-login-container">
      {/* Header Section */}
      <section className="section-one">
        <h1>Welcome to College Grievance Portal</h1>
        <p>Please enter your credentials below to log in.</p>
      </section>

      {/* Login Form Section */}
      <section className="section-two">
        <div className="staff-login-card">
          <h2>Admin Login</h2>
          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                className="form-control"
                id="adminUsername"
                placeholder="admin (preset credential)"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                className="form-control"
                id="adminPassword"
                placeholder="admin123 (preset credential)"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
            </div>
            {/* {errorMessage && <p className="error-message">{errorMessage}</p>} */}
            <button type="submit" className="btn btn-primary w-100">
              Admin Login
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Login;