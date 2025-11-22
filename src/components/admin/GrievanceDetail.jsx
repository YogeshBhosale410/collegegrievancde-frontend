import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MobileGrievanceDetail from "./MobileGrievanceDetail";
import "./MobileAdmin.css";

const GrievanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("resolved");

  useEffect(() => {
    const fetchGrievance = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/getGrievanceDetails/${id}`
        );
        if (!response.ok) throw new Error("Could not fetch grievance details");
        const data = await response.json();
        setGrievance(data);
        setStatus(data.status.toLowerCase());
      } catch (error) {
        setError("Could not fetch grievance details");
      } finally {
        setLoading(false);
      }
    };
    fetchGrievance();
  }, [id]);

  const handleStatusUpdate = async () => {
    try {
      const resolvedBy = 1; // Admin user ID
      const response = await fetch(
        `http://localhost:5000/api/updateGrievanceStatus/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, resolved_by: resolvedBy }),
        }
      );

      const data = await response.json();
      console.log("Response:", data);

      if (response.ok && data.success) {
        alert("Grievance status updated successfully!");
        // Refresh the page to show updated status
        window.location.reload();
      } else {
        console.error("Error details:", data);
        throw new Error(data.message || "Failed to update grievance status");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error updating grievance status: " + error.message);
    }
  };

  const handleSetPriority = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/grievances/${id}/priority`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        alert("Grievance priority set successfully!");
        // Update the grievance state with new priority info
        setGrievance({
          ...grievance,
          priority: data.priority,
          priority_set_by: data.priority_set_by
        });
      } else {
        throw new Error(data.message || "Failed to set grievance priority");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error setting grievance priority: " + error.message);
    }
  };

  const handleRemovePriority = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/grievances/${id}/priority/remove`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        alert("Grievance priority removed successfully!");
        // Update the grievance state with new priority info
        setGrievance({
          ...grievance,
          priority: data.priority,
          priority_set_by: data.priority_set_by
        });
      } else {
        throw new Error(data.message || "Failed to remove grievance priority");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error removing grievance priority: " + error.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-danger">{error}</div>;

  return (
    <>
      {/* Desktop version */}
      <div className="d-none d-md-block">
        <div className="container-fluid mt-4">
          <h2>Grievance Details</h2>
          {grievance ? (
            <div className="card p-4 w-100 h-100">
              <div className="card-body w-100">
                <h3 className="card-title">{grievance.title}</h3>
                <p className="w-100">
                  <strong>Description:</strong> <span className="d-block w-100">{grievance.description}</span>
                </p>
                <p>
                  <strong>Status:</strong> {grievance.status}
                </p>
                <p>
                  <strong>Priority:</strong> 
                  <span className={`badge ${String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' ? 'bg-danger' : String(grievance.priority).toLowerCase()==='high' ? 'bg-warning' : String(grievance.priority).toLowerCase()==='medium' ? 'bg-warning text-dark' : 'bg-secondary'} ms-2`}>
                    {String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' ? 'Priority' : grievance.priority}
                  </span>
                  {String(grievance.priority).toLowerCase()==='high' && String(grievance.priority_set_by).toLowerCase()==='admin' && (
                    <span className="badge bg-dark ms-2">by Admin</span>
                  )}
                </p>
                <p>
                  <strong>Created At:</strong>{" "}
                  {new Date(grievance.created_at).toLocaleString()}
                </p>
                {grievance.image && (
                  <img
                    src={`http://localhost:5000/${grievance.image}`}
                    alt="Grievance"
                    className="img-fluid mt-3"
                    style={{ width: "100%", maxWidth: "500px", height: "auto", objectFit: "cover" }}
                  />
                )}

                {/* Priority Management */}
                <div className="mt-4">
                  {String(grievance.priority_set_by).toLowerCase()==='admin' ? (
                    <button
                      className="btn btn-warning mt-3 w-100"
                      onClick={handleRemovePriority}
                    >
                      Remove Admin Priority
                    </button>
                  ) : (
                    <button
                      className="btn btn-danger mt-3 w-100"
                      onClick={handleSetPriority}
                    >
                      Set as High Priority
                    </button>
                  )}
                </div>

                {/* Update Status */}
                <div className="mt-4">
                  <label htmlFor="status" className="form-label">
                    Update Status:
                  </label>
                  <select
                    id="status"
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In-Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    className="btn btn-success mt-3 w-100"
                    onClick={handleStatusUpdate}
                  >
                    Update Status
                  </button>
                </div>
                
                <button
                  className="btn btn-secondary mt-3 w-100"
                  onClick={() => navigate(-1)}
                >
                  Back
                </button>
              </div>
            </div>
          ) : (
            <div>No grievance found</div>
          )}
        </div>
      </div>

      {/* Mobile version */}
      <div className="d-md-none">
        <MobileGrievanceDetail 
          grievance={grievance}
          status={status}
          setStatus={setStatus}
          handleStatusUpdate={handleStatusUpdate}
          handleSetPriority={handleSetPriority}
          handleRemovePriority={handleRemovePriority}
        />
      </div>
    </>
  );
};

export default GrievanceDetail;