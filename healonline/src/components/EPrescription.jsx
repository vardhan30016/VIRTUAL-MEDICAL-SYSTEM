import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const EPrescription = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    const allAppointments = JSON.parse(localStorage.getItem("appointments") || "[]");
    const userPrescriptions = allAppointments.filter(
      (a) => a.patientEmail === user.email && a.prescription
    );
    setPrescriptions(userPrescriptions);
  }, [user.email]);

  const handleBack = () => navigate("/home");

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

        <h1 style={{ fontSize: "1.8rem", fontWeight: "700" }}>E-Prescriptions</h1>

        <img
          src="https://cdn-icons-png.flaticon.com/512/2965/2965567.png"
          alt="Rx Icon"
          style={{ width: "55px", height: "55px" }}
        />
      </div>

      {/* ================= NO PRESCRIPTIONS ================= */}
      {prescriptions.length === 0 ? (
        <p
          style={{
            fontSize: "1.2rem",
            fontWeight: "700",
            color: "#0f3d4e",
            textAlign: "center",
            marginTop: "50px",
          }}
        >
          No prescriptions available.
        </p>
      ) : (
        prescriptions.map((presc, index) => (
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
              e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.25)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0px)";
              e.currentTarget.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
            }}
          >
            {/* DOCTOR SECTION */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                marginBottom: "15px",
              }}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/3774/3774299.png"
                alt="Doctor Icon"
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
                    margin: 0,
                    fontSize: "1.3rem",
                    fontWeight: "700",
                  }}
                >
                  Dr. {presc.doctorDisplayName || presc.doctor}
                </h3>
                <p style={{ margin: 0, opacity: "0.7" }}>Certified Practitioner</p>
              </div>
            </div>

            {/* DETAILS */}
            <p style={{ marginBottom: "8px" }}>
              <strong style={{ color: "#0f766e" }}>Health Issue:</strong> {presc.issue}
            </p>

            <div
              style={{
                background: "#f0fdfa",
                padding: "15px",
                borderRadius: "10px",
                borderLeft: "5px solid #14b8a6",
                marginBottom: "12px",
              }}
            >
              <p style={{ marginBottom: "5px" }}>
                <strong style={{ color: "#0f766e" }}>Prescription:</strong>
              </p>
              <p style={{ margin: 0 }}>{presc.prescription}</p>
            </div>

            <p>
              <strong style={{ color: "#0f766e" }}>Date:</strong> {presc.date}
            </p>

            {/* DOWNLOAD BUTTON */}
            <button
              style={{
                marginTop: "12px",
                background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "25px",
                cursor: "pointer",
                fontWeight: "600",
                boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
              }}
              onClick={() => alert("PDF Download Coming Soon 😊")}
              onMouseOver={(e) => (e.target.style.opacity = "0.85")}
              onMouseOut={(e) => (e.target.style.opacity = "1")}
            >
              Download PDF
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default EPrescription;
