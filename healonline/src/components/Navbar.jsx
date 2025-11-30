import React from "react";
import { Link } from "react-router-dom";

const Navbar = ({ user, onLogout }) => {
  return (
    <nav
      style={{
        width: "100%",
        padding: "12px 25px",
        background: "linear-gradient(135deg, #2563eb, #1e40af)",
        color: "white",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        position: "sticky",
        top: 0,
        zIndex: 999,
      }}
    >
      {/* Logo + Icon */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <img
          src="/image6.jpg" // ⭐ your logo image
          alt="logo"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid white",
          }}
        />
        <span style={{ fontSize: "1.4rem", fontWeight: "700" }}>
          HealOnline
        </span>
      </div>

      {/* Navigation Links */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          fontSize: "1rem",
          fontWeight: "500",
        }}
      >
        {/* PATIENT LINKS */}
        {user.role === "patient" && (
          <>
            <Link
              to="/home"
              style={linkStyle}
            >
              Home
            </Link>
            <Link
              to="/doctors"
              style={linkStyle}
            >
              Doctors
            </Link>
            <Link
              to="/medical-records"
              style={linkStyle}
            >
              Medical Records
            </Link>
            <Link
              to="/e-prescription"
              style={linkStyle}
            >
              E-Prescription
            </Link>
            <Link
              to="/virtual-consultation"
              style={linkStyle}
            >
              Video Call
            </Link>
          </>
        )}

        {/* DOCTOR LINK */}
        {user.role === "doctor" && (
          <Link to="/dashboard" style={linkStyle}>
            Doctor Panel
          </Link>
        )}

        {/* PHARMACIST LINK */}
        {user.role === "pharmacist" && (
          <Link to="/dashboard" style={linkStyle}>
            Pharmacist Panel
          </Link>
        )}

        {/* ADMIN LINK */}
        {user.role === "admin" && (
          <Link to="/dashboard" style={linkStyle}>
            Admin Panel
          </Link>
        )}

        {/* Logout */}
        <button
          onClick={onLogout}
          style={{
            backgroundColor: "white",
            color: "#1e3a8a",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "600",
            transition: "0.3s",
          }}
          onMouseOver={(e) =>
            (e.target.style.backgroundColor = "#dbeafe")
          }
          onMouseOut={(e) =>
            (e.target.style.backgroundColor = "white")
          }
        >
          Logout
        </button>

        {/* ⭐ Profile Avatar */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/847/847969.png"
          alt="profile"
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            border: "2px solid white",
            cursor: "pointer",
          }}
        />
      </div>
    </nav>
  );
};

/* ⭐ Reusable Link Style + Hover Effect */
const linkStyle = {
  color: "white",
  textDecoration: "none",
  padding: "6px 10px",
  borderRadius: "4px",
  transition: "0.3s",
};

export default Navbar;
