import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Payment = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState("UPI");

  const handlePayment = () => {
    setLoading(true);

    setTimeout(() => {
      // Store payment record
      const payments = JSON.parse(localStorage.getItem("payments") || "[]");
      payments.push({
        amount: 499,
        method,
        date: new Date().toLocaleString(),
        status: "Success",
      });
      localStorage.setItem("payments", JSON.stringify(payments));

      setLoading(false);
      alert("🎉 Payment Successful!");

      navigate("/home");
    }, 1500);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f0f5ff",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          width: "95%",
          maxWidth: "420px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
          Payment for Consultation
        </h2>

        <p style={{ textAlign: "center", marginBottom: "20px" }}>
          Amount to Pay: <strong>₹499</strong>
        </p>

        <label style={{ fontWeight: "bold" }}>Select Payment Method:</label>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "6px",
            marginTop: "5px",
            border: "1px solid #ccc",
          }}
        >
          <option>UPI</option>
          <option>Card</option>
          <option>Net Banking</option>
          <option>Wallet</option>
        </select>

        <button
          onClick={handlePayment}
          style={{
            marginTop: "20px",
            width: "100%",
            padding: "12px",
            background: "#1e40af",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>
      </div>
    </div>
  );
};

export default Payment;
