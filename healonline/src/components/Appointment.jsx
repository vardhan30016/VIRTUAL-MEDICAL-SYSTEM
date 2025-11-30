import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// Doctor details (you can fetch from backend later)
const doctorProfiles = {
  "Dr. Arjun Mehta": {
    specialization: "Cardiologist",
    fee: 500,
    rating: 4.8,
    img: "https://cdn-icons-png.flaticon.com/512/3774/3774299.png",
  },
  "Dr. Priya Sharma": {
    specialization: "Dermatologist",
    fee: 350,
    rating: 4.6,
    img: "https://cdn-icons-png.flaticon.com/512/706/706814.png",
  },
  "Dr. Rahul Kumar": {
    specialization: "Neurologist",
    fee: 700,
    rating: 4.9,
    img: "https://cdn-icons-png.flaticon.com/512/607/607414.png",
  },
  "Dr. Sarah Lee": {
    specialization: "Pediatrician",
    fee: 300,
    rating: 4.7,
    img: "https://cdn-icons-png.flaticon.com/512/1995/1995574.png",
  },
  "Dr. Amit Patel": {
    specialization: "Orthopedic",
    fee: 450,
    rating: 4.5,
    img: "https://cdn-icons-png.flaticon.com/512/3063/3063822.png",
  },
};

const Appointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [doctorName, setDoctorName] = useState("");
  const [doctorDetails, setDoctorDetails] = useState(null);

  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [issue, setIssue] = useState("");
  const [phone, setPhone] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  useEffect(() => {
    if (location.state && location.state.doctor) {
      const doc = location.state.doctor.trim();
      setDoctorName(doc);
      setDoctorDetails(doctorProfiles[doc]);
    }
  }, [location.state]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
    window.location.reload();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!patientName || !age || !gender || !issue || !phone || !appointmentDate || !appointmentTime) {
      alert("❗ Please fill all fields before booking.");
      return;
    }

    const appointments = JSON.parse(localStorage.getItem("appointments") || "[]");
    const normalizedDoctorName = doctorName.toLowerCase().replace(/\s+/g, "");

    appointments.push({
      doctor: normalizedDoctorName,
      doctorDisplayName: doctorName,
      patientName,
      patientEmail: user.email,
      age,
      gender,
      issue,
      phone,
      date: `${appointmentDate} at ${appointmentTime}`,
      response: "",
      prescription: "",
      fee: doctorDetails.fee,
    });

    localStorage.setItem("appointments", JSON.stringify(appointments));

    alert("🎉 Appointment booked successfully!");
    navigate("/payment");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "25px",
        background: "linear-gradient(135deg, #e6f7f7, #ffffff)",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          padding: "20px",
          background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
          borderRadius: "14px",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 6px 20px rgba(0,0,0,0.20)",
        }}
      >
        <button
          onClick={() => navigate("/doctors")}
          style={buttonStyle}
        >
          Back
        </button>

        <h1 style={{ fontSize: "1.8rem", fontWeight: 700 }}>Book Appointment</h1>

        <button onClick={handleLogout} style={buttonStyle}>
          Logout
        </button>
      </div>

      {/* DOCTOR INFO */}
      {doctorDetails && (
        <div
          style={{
            margin: "25px auto",
            maxWidth: "600px",
            background: "white",
            padding: "20px",
            borderRadius: "14px",
            boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
            display: "flex",
            gap: "20px",
            alignItems: "center",
          }}
        >
          <img
            src={doctorDetails.img}
            alt="doctor"
            style={{
              width: "90px",
              borderRadius: "50%",
              border: "3px solid #14b8a6",
            }}
          />

          <div>
            <h2 style={{ fontWeight: 700, color: "#0f3d4e" }}>{doctorName}</h2>
            <p style={{ margin: 0, color: "#0ea5a0" }}>{doctorDetails.specialization}</p>
            <p style={{ margin: 0 }}>⭐ {doctorDetails.rating}</p>
            <p style={{ marginTop: 5, fontWeight: 700 }}>Consultation Fee: ₹{doctorDetails.fee}</p>
          </div>
        </div>
      )}

      {/* FORM */}
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          padding: "25px",
          backgroundColor: "white",
          borderRadius: "16px",
          boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <input placeholder="Patient Name" value={patientName} onChange={(e) => setPatientName(e.target.value)} style={inputStyle} />
          <input type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} style={inputStyle} />

          <select value={gender} onChange={(e) => setGender(e.target.value)} style={inputStyle}>
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <input placeholder="Health Issue / Symptoms" value={issue} onChange={(e) => setIssue(e.target.value)} style={inputStyle} />
          <input placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />

          {/* DATE PICKER */}
          <input type="date" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} style={inputStyle} />

          {/* TIME PICKER */}
          <input type="time" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} style={inputStyle} />

          <button type="submit" style={submitBtn}>
            Book Appointment & Proceed to Payment
          </button>
        </form>
      </div>
    </div>
  );
};

/* ===== STYLES ===== */
const inputStyle = {
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
};

const buttonStyle = {
  background: "white",
  color: "#0f766e",
  border: "none",
  padding: "10px 18px",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: 600,
};

const submitBtn = {
  background: "linear-gradient(135deg,#0ea5a0,#14b8a6)",
  color: "white",
  border: "none",
  padding: "14px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
  marginTop: "10px",
};

export default Appointment;
