import React from "react";
import { Link } from "react-router-dom";
import "./Sidebar.css"; // Import the CSS file

const Sidebar = () => {
  return (
    <div className="sidebar">
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link to="/admindashboard" className="nav-link">
            📊 Admin Dashboard
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/manage-classes" className="nav-link">
            📚 Manage Classes/Semester
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/manage-grievance-types" className="nav-link">
            📋 Manage Grievance Types
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/manage-staff" className="nav-link">
            👥 Manage Staff
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/manage-students" className="nav-link">
            🎓 Manage Students
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/view-all-grievances" className="nav-link">
            📊 View Grievances Feedback
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
