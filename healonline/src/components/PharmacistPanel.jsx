import React from "react";

const PharmacistPanel = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "30px",
        background: "linear-gradient(135deg, #e6f7f7, #ffffff)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          width: "100%",
          maxWidth: "900px",
          padding: "25px",
          background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
          color: "white",
          borderRadius: "16px",
          textAlign: "center",
          marginBottom: "30px",
          boxShadow: "0 6px 25px rgba(0,0,0,0.25)",
        }}
      >
        <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>
          Pharmacist Dashboard
        </h1>
        <p style={{ fontSize: "1.1rem", opacity: "0.95" }}>
          Manage prescriptions and dispense patient medications
        </p>
      </div>

      {/* CARDS */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "30px",
          justifyContent: "center",
          width: "100%",
          maxWidth: "1200px",
        }}
      >
        {[
          {
            title: "Prescriptions",
            desc: "View and verify doctor prescriptions",
            img: "https://cdn-icons-png.flaticon.com/512/2965/2965567.png",
          },
          {
            title: "Medicines Stock",
            desc: "Check available medicines and stock details",
            img: "https://cdn-icons-png.flaticon.com/512/4320/4320313.png",
          },
          {
            title: "Patient Orders",
            desc: "Manage medicine pickup & delivery orders",
            img: "https://cdn-icons-png.flaticon.com/512/3840/3840758.png",
          },
        ].map((card, index) => (
          <div
            key={index}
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
              e.currentTarget.style.background =
                "linear-gradient(135deg, #f0ffff, #e0f7f7)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0px)";
              e.currentTarget.style.boxShadow =
                "0 6px 25px rgba(0,0,0,0.18)";
              e.currentTarget.style.background = "white";
            }}
          >
            <img
              src={card.img}
              alt={card.title}
              style={{
                width: "85px",
                height: "85px",
                marginBottom: "15px",
              }}
            />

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

            <p style={{ color: "#475569", fontSize: "0.95rem" }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PharmacistPanel;
