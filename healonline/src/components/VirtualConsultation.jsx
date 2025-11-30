import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const VirtualConsultation = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const allAppointments = JSON.parse(localStorage.getItem("appointments") || "[]");
    const userAppointments = allAppointments.filter(
      (a) => a.patientEmail === user.email
    );
    setAppointments(userAppointments);
  }, [user.email]);

  const handleBack = () => navigate("/home");

  const joinVideoCall = () => {
    navigate("/videocall");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "30px",
        background: "linear-gradient(135deg, #e6f7f7, #ffffff)",
      }}
    >
      {/* ================= HEADER ================= */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "25px",
          background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
          color: "white",
          borderRadius: "14px",
          marginBottom: "30px",
          boxShadow: "0 6px 25px rgba(0,0,0,0.25)",
        }}
      >
        <button
          onClick={handleBack}
          style={{
            background: "white",
            color: "#0f766e",
            border: "none",
            padding: "10px 20px",
            borderRadius: "25px",
            cursor: "pointer",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#d1faf5")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "white")}
        >
          Back
        </button>

        <h1 style={{ fontSize: "1.8rem", fontWeight: "700" }}>
          Virtual Consultations
        </h1>

        <img
          src="https://cdn-icons-png.flaticon.com/512/3798/3798149.png"
          alt="Consult Icon"
          style={{ width: "55px", height: "55px" }}
        />
      </div>

      {/* ================= NO DATA ================= */}
      {appointments.length === 0 ? (
        <p
          style={{
            fontSize: "1.2rem",
            fontWeight: "700",
            color: "#0f3d4e",
            textAlign: "center",
            marginTop: "50px",
          }}
        >
          No virtual consultations available.
        </p>
      ) : (
        appointments.map((app, index) => (
          <div
            key={index}
            style={{
              background: "white",
              padding: "25px",
              borderRadius: "16px",
              boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
              width: "95%",
              maxWidth: "650px",
              margin: "0 auto 25px",
              transition: "0.3s",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-8px)";
              e.currentTarget.style.boxShadow =
                "0 12px 30px rgba(0,0,0,0.25)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 8px 25px rgba(0,0,0,0.15)";
            }}
          >
            {/* DOCTOR DETAILS */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                marginBottom: "10px",
              }}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/3774/3774299.png"
                alt="Doctor"
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  border: "3px solid #14b8a6",
                }}
              />
              <div>
                <h3
                  style={{
                    color: "#0f3d4e",
                    fontSize: "1.3rem",
                    fontWeight: "700",
                    margin: 0,
                  }}
                >
                  Dr. {app.doctorDisplayName || app.doctor}
                </h3>
                <p style={{ margin: 0, opacity: "0.75" }}>Online Consultation</p>
              </div>
            </div>

            {/* APPOINTMENT DETAILS */}
            <p style={{ marginBottom: "8px" }}>
              <strong style={{ color: "#0f766e" }}>Issue:</strong> {app.issue}
            </p>

            <p style={{ marginBottom: "8px" }}>
              <strong style={{ color: "#0f766e" }}>Date:</strong> {app.date}
            </p>

            {/* STATUS BADGE */}
            <div
              style={{
                display: "inline-block",
                padding: "5px 14px",
                borderRadius: "20px",
                fontWeight: "600",
                marginBottom: "12px",
                background:
                  app.response
                    ? "rgba(34,197,94,0.2)"
                    : "rgba(234,179,8,0.2)",
                color: app.response ? "#15803d" : "#b45309",
              }}
            >
              {app.response ? "Responded" : "Pending"}
            </div>

            {/* DOCTOR RESPONSE BOX */}
            {app.response && (
              <div
                style={{
                  background: "#f0fdfa",
                  padding: "15px",
                  borderRadius: "10px",
                  borderLeft: "5px solid #14b8a6",
                  marginBottom: "15px",
                }}
              >
                <p style={{ marginBottom: "5px" }}>
                  <strong style={{ color: "#0f766e" }}>Doctor's Advice:</strong>
                </p>
                <p style={{ margin: 0 }}>{app.response}</p>
              </div>
            )}

            {/* JOIN VIDEO CALL BUTTON */}
            <button
              onClick={joinVideoCall}
              style={{
                marginTop: "10px",
                background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "25px",
                cursor: "pointer",
                fontWeight: "600",
                boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
              }}
              onMouseOver={(e) => (e.target.style.opacity = "0.85")}
              onMouseOut={(e) => (e.target.style.opacity = "1")}
            >
              Join Video Call
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default VirtualConsultation;
