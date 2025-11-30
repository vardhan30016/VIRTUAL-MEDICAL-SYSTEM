import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const MedicalRecords = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [records, setRecords] = useState([]);

  useEffect(() => {
    const allAppointments = JSON.parse(localStorage.getItem("appointments") || "[]");
    const userRecords = allAppointments.filter(
      (rec) => rec.patientEmail === user.email
    );
    setRecords(userRecords);
  }, [user.email]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
    window.location.reload();
  };

  const handleClearRecords = () => {
    if (window.confirm("Are you sure you want to clear all medical records?")) {
      const allAppointments = JSON.parse(localStorage.getItem("appointments") || "[]");
      const remaining = allAppointments.filter(
        (rec) => rec.patientEmail !== user.email
      );
      localStorage.setItem("appointments", JSON.stringify(remaining));
      setRecords([]);
    }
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
          onClick={() => navigate("/home")}
          style={{
            background: "white",
            color: "#0f766e",
            border: "none",
            padding: "10px 20px",
            borderRadius: "25px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Back
        </button>

        <h1 style={{ fontSize: "1.8rem", fontWeight: "700" }}>Your Medical Records</h1>

        <button
          onClick={handleLogout}
          style={{
            background: "white",
            color: "#0f766e",
            border: "none",
            padding: "10px 20px",
            borderRadius: "25px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Logout
        </button>
      </div>

      {/* ================= SUMMARY PANEL ================= */}
      {records.length > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "20px",
            marginBottom: "25px",
            flexWrap: "wrap",
          }}
        >
          <SummaryCard
            title="Total Visits"
            count={records.length}
            color="#0ea5a0"
            icon="https://cdn-icons-png.flaticon.com/512/2966/2966485.png"
          />
          <SummaryCard
            title="Responded"
            count={records.filter((r) => r.response).length}
            color="#10b981"
            icon="https://cdn-icons-png.flaticon.com/512/992/992700.png"
          />
          <SummaryCard
            title="Pending"
            count={records.filter((r) => !r.response).length}
            color="#f59e0b"
            icon="https://cdn-icons-png.flaticon.com/512/2891/2891491.png"
          />
        </div>
      )}

      {/* ================= CLEAR BUTTON ================= */}
      {records.length > 0 && (
        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleClearRecords}
            style={{
              background: "red",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "25px",
              cursor: "pointer",
              fontWeight: "700",
              marginBottom: "20px",
            }}
          >
            Clear All Records
          </button>
        </div>
      )}

      {/* ================= RECORD LIST ================= */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          alignItems: "center",
        }}
      >
        {records.length === 0 ? (
          <p
            style={{
              fontSize: "1.2rem",
              fontWeight: "700",
              color: "#0f3d4e",
            }}
          >
            No medical records found.
          </p>
        ) : (
          records.map((rec, index) => (
            <div
              key={index}
              style={{
                background: "white",
                padding: "25px",
                borderRadius: "16px",
                boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                width: "95%",
                maxWidth: "650px",
                transition: "0.3s",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-8px)";
                e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.25)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
              }}
            >
              {/* Doctor Info */}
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
                      fontWeight: "700",
                      fontSize: "1.3rem",
                      color: "#0f3d4e",
                      margin: 0,
                    }}
                  >
                    Dr. {rec.doctorDisplayName || rec.doctor}
                  </h3>
                  <p style={{ margin: 0, opacity: "0.7" }}>Consulting Doctor</p>
                </div>
              </div>

              {/* Record Info Boxes */}
              <RecordField label="Issue / Symptoms" value={rec.issue} />

              <RecordField
                label="Doctor Response"
                value={rec.response || "Pending"}
                highlight={rec.response}
              />

              <RecordField
                label="Prescription"
                value={rec.prescription || "Pending"}
              />

              <p>
                <strong style={{ color: "#0f766e" }}>Date:</strong> {rec.date}
              </p>

              {/* Download Button */}
              <button
                onClick={() => alert("PDF Download coming soon!")}
                style={{
                  marginTop: "10px",
                  background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "25px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Download Record
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ================= SUB-COMPONENT: Summary Card ================= */
const SummaryCard = ({ title, count, color, icon }) => (
  <div
    style={{
      background: "white",
      width: "200px",
      padding: "20px",
      borderRadius: "14px",
      textAlign: "center",
      boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
    }}
  >
    <img src={icon} alt={title} style={{ width: "55px", marginBottom: "10px" }} />
    <h3 style={{ fontSize: "1rem", color: "#0f3d4e" }}>{title}</h3>
    <p style={{ fontSize: "1.4rem", fontWeight: "700", color }}>{count}</p>
  </div>
);

/* ================= SUB-COMPONENT: Record Field ================= */
const RecordField = ({ label, value, highlight }) => (
  <div
    style={{
      background: highlight ? "#f0fdfa" : "#f8fafc",
      padding: "12px",
      borderLeft: highlight ? "5px solid #14b8a6" : "5px solid #cbd5e1",
      borderRadius: "8px",
      marginBottom: "10px",
    }}
  >
    <strong style={{ color: "#0f766e" }}>{label}:</strong>
    <p style={{ margin: 0 }}>{value}</p>
  </div>
);

export default MedicalRecords;
