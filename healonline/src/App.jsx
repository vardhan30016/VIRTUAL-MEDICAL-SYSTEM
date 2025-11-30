import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

/* ==== COMPONENT IMPORTS ==== */
import Login from "./components/Login";
import Register from "./components/Register";
import Home from "./components/Home";
import Doctors from "./components/Doctors";
import Appointment from "./components/Appointment";
import MedicalRecords from "./components/MedicalRecords";
import DoctorPanel from "./components/DoctorPanel";
import VirtualConsultation from "./components/VirtualConsultation";
import EPrescription from "./components/EPrescription";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

/* ==== NEW FEATURES ==== */
import VideoCall from "./components/VideoCall";
import Payment from "./components/Payment";

function App() {
  const [user, setUser] = useState(null);
  const location = useLocation();

  /* =====================================
     Load logged user on app refresh
  ===================================== */
  useEffect(() => {
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) setUser(JSON.parse(loggedUser));
  }, []);

  const handleLogin = (userData) => setUser(userData);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  /* =====================================
     Hide Header/Navbar on certain pages
  ===================================== */
  const hideHeaderNavbar = [
    "/home",
    "/doctors",
    "/appointment",
    "/medical-records",
    "/dashboard",
    "/virtual-consultation",
    "/e-prescription",
    "/videocall",
    "/payment"
  ].includes(location.pathname);

  return (
    <>
      {/* ==== Header (Hidden for some pages) ==== */}
      {!hideHeaderNavbar && (
        <header className="page-header">LifeLine Portal</header>
      )}

      {/* ==== Navbar (Only visible when logged in) ==== */}
      {user && !hideHeaderNavbar && (
        <Navbar user={user} onLogout={handleLogout} />
      )}

      {/* =====================================
         ALL ROUTES
      ===================================== */}
      <Routes>

        {/* ===========================
           AUTH ROUTES
        ============================ */}
        <Route
          path="/"
          element={
            !user ? (
              <Login onLogin={handleLogin} />
            ) : (
              <Navigate to={user.role === "patient" ? "/home" : "/dashboard"} />
            )
          }
        />

        <Route
          path="/register"
          element={
            !user ? (
              <Register />
            ) : (
              <Navigate to={user.role === "patient" ? "/home" : "/dashboard"} />
            )
          }
        />

        {/* ===========================
           PATIENT ROUTES
        ============================ */}
        {user && user.role === "patient" && (
          <>
            <Route path="/home" element={<Home />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/appointment" element={<Appointment />} />
            <Route path="/medical-records" element={<MedicalRecords />} />

            {/* Patient Virtual Services */}
            <Route
              path="/virtual-consultation"
              element={<VirtualConsultation />}
            />
            <Route path="/e-prescription" element={<EPrescription />} />

            {/* Patient Video Call */}
            <Route path="/videocall" element={<VideoCall />} />

            {/* Payment System */}
            <Route path="/payment" element={<Payment />} />
          </>
        )}

        {/* ===========================
           DOCTOR ROUTES
        ============================ */}
        {user && user.role === "doctor" && (
          <>
            <Route path="/dashboard" element={<DoctorPanel />} />
            <Route path="/videocall" element={<VideoCall />} />
          </>
        )}

        {/* ===== Future Admin / Pharmacist Routes Here ===== */}
      </Routes>

      {/* ==== Footer (Always visible after login) ==== */}
      {user && <Footer />}
    </>
  );
}

export default App;
