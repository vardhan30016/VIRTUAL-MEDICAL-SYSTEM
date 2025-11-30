import React from "react";
import { useNavigate } from "react-router-dom";

const PatientPanel = () => {
  const navigate = useNavigate();

  return (
    <div className="panel" style={{ padding: "30px", textAlign: "center" }}>
      <h2 className="text-2xl font-semibold mb-4">Patient Dashboard</h2>
      <p className="mb-4">Book consultations, view prescriptions, and track your health.</p>

      {/* ⭐ Button to Join Video Consultation */}
      <button
        className="btn"
        onClick={() => navigate("/videocall")}
        style={{ marginTop: "20px" }}
      >
        Join Consultation
      </button>
    </div>
  );
};

export default PatientPanel;
