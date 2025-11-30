import React from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const cards = [
    {
      title: "Doctors",
      path: "/doctors",
      img: "https://cdn-icons-png.flaticon.com/512/3774/3774299.png",
      desc: "Click to view Doctors",
    },
    {
      title: "Medical Records",
      path: "/medical-records",
      img: "https://cdn-icons-png.flaticon.com/512/1120/1120385.png", // fixed icon
      desc: "Click to view Medical Records",
    },
    {
      title: "Virtual Consultation",
      path: "/virtual-consultation",
      img: "https://cdn-icons-png.flaticon.com/512/3798/3798149.png",
      desc: "Click to start Video Consultation",
    },
    {
      title: "E-Prescription",
      path: "/e-prescription",
      img: "https://cdn-icons-png.flaticon.com/512/2965/2965567.png",
      desc: "Click to view E-Prescription",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
    window.location.reload();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "30px",
        background: "linear-gradient(135deg, #e6f7f7, #ffffff)", // modern hospital grade color
      }}
    >
      {/* ================== HEADER ================== */}
      <div
        style={{
          padding: "35px 25px",
          background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
          color: "white",
          borderRadius: "18px",
          marginBottom: "40px",
          textAlign: "center",
          boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
        }}
      >
        <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>
          Welcome, {user.email?.split("@")[0] || "User"}!
        </h1>

        <p style={{ fontSize: "1.1rem", marginTop: "8px", opacity: "0.95" }}>
          Your Virtual Healthcare Dashboard
        </p>

        <button
          onClick={handleLogout}
          style={{
            marginTop: "18px",
            backgroundColor: "#ffffff",
            color: "#0f766e",
            border: "none",
            padding: "10px 20px",
            borderRadius: "25px",
            cursor: "pointer",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            transition: "0.3s",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#d1faf5")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "white")}
        >
          Logout
        </button>
      </div>

      {/* ================== CARDS SECTION ================== */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "35px",
          justifyContent: "center",
        }}
      >
        {cards.map((card) => (
          <div
            key={card.title}
            onClick={() => navigate(card.path)}
            style={{
              width: "260px",
              background: "white",
              padding: "28px",
              borderRadius: "18px",
              textAlign: "center",
              cursor: "pointer",
              boxShadow: "0 6px 25px rgba(0,0,0,0.18)",
              transition: "0.35s",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-12px)";
              e.currentTarget.style.boxShadow =
                "0 15px 35px rgba(0,0,0,0.30)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0px)";
              e.currentTarget.style.boxShadow =
                "0 6px 25px rgba(0,0,0,0.18)";
            }}
          >
            {/* ICON */}
            <img
              src={card.img}
              alt={card.title}
              style={{
                width: "85px",
                height: "85px",
                marginBottom: "15px",
              }}
            />

            {/* TITLE */}
            <h3
              style={{
                fontSize: "1.3rem",
                fontWeight: "700",
                color: "#0f3d4e",
                marginBottom: "10px",
              }}
            >
              {card.title}
            </h3>

            {/* DESCRIPTION */}
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
