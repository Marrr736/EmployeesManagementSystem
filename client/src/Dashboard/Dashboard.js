import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import "./dashboard.css";

export default function Dashboard() {
  const [pendingCount, setPendingCount] = useState(0);
  const navigate = useNavigate(); // Initialize the useNavigate hook for navigation

  const email = getEmail();
  console.log(email);

  useEffect(() => {
    fetchPendingTimeOffsCount();
  }, [email]);

  const fetchPendingTimeOffsCount = async () => {
    try {
      const response = await fetch(`/getAllTimeOffs?email=${email}`);
      if (!response.ok) {
        throw new Error("Failed to fetch the count of pending time-offs");
      }
      const data = await response.json();
      const count = JSON.parse(data).length;
      console.log(count);
      setPendingCount(count);
    } catch (error) {
      console.error("Error fetching pending time-offs count:", error);
    }
  };

  // Function to handle logging out
  const handleLogout = () => {
    localStorage.removeItem("userEmail"); // Clear the email from local storage
    navigate("/login"); // Redirect to the login page
  };

  return (
    <div className="dashboard-container">
      <div className="menu-bar">
        {email !== "manager@mail.com" && (
          <Link to="employeeCalendar" className="menu-item">Calendar View</Link>
        )}
        {email === "manager@mail.com" && (
          <Link to="managerCalendar" className="menu-item">Calendar Edit</Link>
        )}
        {email === "manager@mail.com" && (
          <Link to="timeOffApprove" className="menu-item">Approve TimeOffs</Link>
        )}
        {email !== "manager@mail.com" && (
          <Link to="request" className="menu-item">
            TimeOffs
            {pendingCount > 0 && <span className="pending-count">{pendingCount}</span>}
          </Link>
        )}
        {email === "manager@mail.com" && (
          <Link to="teamManagement" className="menu-item">Team Management</Link>
        )}
        <button className="menu-item logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
      <div className="content">
        <Outlet /> {/* Child components will render here */}
      </div>
    </div>
  );
}

function getEmail() {
  return localStorage.getItem("userEmail");
}