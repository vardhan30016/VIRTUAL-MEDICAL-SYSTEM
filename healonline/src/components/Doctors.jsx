import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Doctors data (sample). In a real app this would come from backend.
 * Each doctor has: name, specialization, experience, rating, fee, available, img, tags
 */
const doctorsList = [
  {
    name: "Dr. Arjun Mehta",
    specialization: "Cardiologist",
    experience: "12 Years",
    rating: 4.8,
    fee: 500,
    available: true,
    img: "https://cdn-icons-png.flaticon.com/512/3774/3774299.png",
    tags: ["heart", "chest pain", "shortness of breath", "ecg", "bp"],
  },
  {
    name: "Dr. Priya Sharma",
    specialization: "Dermatologist",
    experience: "8 Years",
    rating: 4.6,
    fee: 350,
    available: false,
    img: "https://cdn-icons-png.flaticon.com/512/706/706814.png",
    tags: ["skin", "acne", "rashes", "eczema", "itching"],
  },
  {
    name: "Dr. Rahul Kumar",
    specialization: "Neurologist",
    experience: "10 Years",
    rating: 4.9,
    fee: 700,
    available: true,
    img: "https://cdn-icons-png.flaticon.com/512/607/607414.png",
    tags: ["headache", "migraine", "seizure", "weakness", "numbness"],
  },
  {
    name: "Dr. Sarah Lee",
    specialization: "Pediatrician",
    experience: "6 Years",
    rating: 4.7,
    fee: 300,
    available: true,
    img: "https://cdn-icons-png.flaticon.com/512/1995/1995574.png",
    tags: ["child", "fever", "vaccination", "cough", "growth"],
  },
  {
    name: "Dr. Amit Patel",
    specialization: "Orthopedic",
    experience: "14 Years",
    rating: 4.5,
    fee: 450,
    available: false,
    img: "https://cdn-icons-png.flaticon.com/512/3063/3063822.png",
    tags: ["joint pain", "knee", "hip", "fracture", "sprain"],
  },
];

const Doctors = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("All");
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // NEW: symptom input + recommendation results
  const [symptoms, setSymptoms] = useState("");
  const [recommendations, setRecommendations] = useState([]); // [{doctor, score, reasons}]
  const [showOnlyRecommended, setShowOnlyRecommended] = useState(false);

  const specializations = [
    "All",
    "Cardiologist",
    "Dermatologist",
    "Neurologist",
    "Pediatrician",
    "Orthopedic",
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const filteredDoctors = doctorsList
    .filter(
      (doc) =>
        (selectedSpecialization === "All" || doc.specialization === selectedSpecialization) &&
        doc.name.toLowerCase().includes(search.toLowerCase())
    )
    // If recommendations exist and user asked to show only recommended, filter accordingly
    .filter((doc) => {
      if (!showOnlyRecommended || recommendations.length === 0) return true;
      return recommendations.some((r) => r.doctor.name === doc.name);
    });

  // ===== Simple client-side "AI" recommender =====
  // Strategy:
  //  - Split symptoms into keywords
  //  - For each doctor, score matches against their tags + specialization
  //  - Return sorted list with reasons and score (score 0..1)
  const recommendDoctors = (symptomText) => {
    if (!symptomText || symptomText.trim().length < 2) {
      setRecommendations([]);
      return;
    }

    const text = symptomText.toLowerCase();
    const keywords = Array.from(
      new Set(
        text
          .replace(/[^\w\s]/g, " ")
          .split(/\s+/)
          .filter(Boolean)
      )
    );

    // small synonyms map to improve matching
    const synonymMap = {
      fever: ["fever", "temperature", "high temperature"],
      cough: ["cough", "coughing"],
      head: ["headache", "head", "migraine"],
      chest: ["chest", "chest pain", "palpitation"],
      pain: ["pain", "ache", "aching"],
      rash: ["rash", "rashes", "eczema"],
      child: ["child", "kid", "baby", "infant"],
      joint: ["joint", "knee", "hip", "elbow"],
      seizure: ["seizure", "fits"],
      breath: ["shortness", "breath", "breathing"],
    };

    // expand keywords using synonym map
    const expanded = new Set(keywords);
    keywords.forEach((k) => {
      Object.entries(synonymMap).forEach(([key, forms]) => {
        if (forms.includes(k) || k.includes(key)) forms.forEach((f) => expanded.add(f));
      });
    });

    const expandedKeys = Array.from(expanded);

    // score doctors
    const scored = doctorsList.map((doc) => {
      let score = 0;
      const reasons = [];

      // match specialization (strong signal)
      const spec = doc.specialization.toLowerCase();
      expandedKeys.forEach((kw) => {
        if (spec.includes(kw)) {
          score += 3; // high weight for specialization match
          if (!reasons.includes(`Specialization match: ${doc.specialization}`))
            reasons.push(`Specialization match: ${doc.specialization}`);
        }
      });

      // match tags
      doc.tags.forEach((tag) => {
        expandedKeys.forEach((kw) => {
          if (tag.includes(kw) || kw.includes(tag)) {
            score += 2;
            if (!reasons.includes(`Matches: ${tag}`)) reasons.push(`Matches: ${tag}`);
          }
        });
      });

      // partial word matches in tags (lower weight)
      doc.tags.forEach((tag) => {
        expandedKeys.forEach((kw) => {
          if (tag.includes(kw) || kw.includes(tag)) { /* already handled */ }
          else if (tag.includes(kw.slice(0, 3)) || kw.includes(tag.slice(0, 3))) {
            score += 0.5;
            if (!reasons.includes(`Partial match: ${tag}`)) reasons.push(`Partial match: ${tag}`);
          }
        });
      });

      // availability bonus & rating bonus
      if (doc.available) score += 0.75;
      score += (doc.rating - 4) * 0.5; // small bonus for higher rating

      return { doctor: doc, score, reasons };
    });

    // normalize scores and sort
    const maxScore = Math.max(...scored.map((s) => s.score), 1);
    const normalized = scored
      .map((s) => ({ ...s, norm: Math.round((s.score / maxScore) * 100) / 100 }))
      .sort((a, b) => b.norm - a.norm);

    // keep only those with some signal (norm > 0.15)
    const results = normalized.filter((r) => r.norm > 0.15);

    setRecommendations(results);
    setShowOnlyRecommended(true);
  };

  const clearRecommendations = () => {
    setRecommendations([]);
    setShowOnlyRecommended(false);
    setSymptoms("");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "28px",
        background: "linear-gradient(135deg, #e6f7f7, #ffffff)",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          padding: "18px",
          background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
          borderRadius: "12px",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 6px 20px rgba(0,0,0,0.20)",
        }}
      >
        <button
          onClick={() => navigate("/home")}
          style={{
            background: "white",
            color: "#0f766e",
            border: "none",
            padding: "10px 18px",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Back
        </button>

        <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>Find Your Doctor</h1>

        <button
          onClick={handleLogout}
          style={{
            background: "white",
            color: "#0f766e",
            border: "none",
            padding: "10px 18px",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </div>

      {/* SEARCH / FILTER / SYMPTOMS (RECOMMENDER) */}
      <div style={{ marginTop: 22, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search doctor by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: 12,
            width: 260,
            borderRadius: 10,
            border: "1px solid #d1eaea",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
          }}
        />

        <select
          value={selectedSpecialization}
          onChange={(e) => setSelectedSpecialization(e.target.value)}
          style={{
            padding: 12,
            borderRadius: 10,
            border: "1px solid #d1eaea",
            width: 180,
          }}
        >
          {specializations.map((spec) => (
            <option key={spec}>{spec}</option>
          ))}
        </select>

        {/* Symptoms input for AI Recommendation */}
        <input
          type="text"
          placeholder="Describe symptoms (e.g. chest pain, fever, rash...)"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          style={{
            padding: 12,
            flex: 1,
            minWidth: 280,
            borderRadius: 10,
            border: "1px solid #d1eaea",
          }}
        />

        <button
          onClick={() => recommendDoctors(symptoms)}
          style={{
            padding: "10px 14px",
            background: "linear-gradient(135deg,#0ea5a0,#14b8a6)",
            color: "white",
            border: "none",
            borderRadius: 10,
            cursor: "pointer",
            fontWeight: 700,
          }}
        >
          Recommend
        </button>

        <button
          onClick={clearRecommendations}
          style={{
            padding: "10px 14px",
            background: "#f3f4f6",
            color: "#0f3d4e",
            border: "1px solid #e6f7f7",
            borderRadius: 10,
            cursor: "pointer",
            fontWeight: 700,
          }}
        >
          Clear
        </button>

        {/* toggle to show only recommended */}
        <label style={{ marginLeft: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="checkbox"
            checked={showOnlyRecommended}
            onChange={(e) => setShowOnlyRecommended(e.target.checked)}
          />
          <span style={{ fontSize: 13 }}>Show recommended only</span>
        </label>
      </div>

      {/* RECOMMENDATIONS SUMMARY */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ background: "white", padding: 12, borderRadius: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.06)" }}>
            <strong>Top Recommendation:</strong>
            <div style={{ marginTop: 8 }}>
              <strong style={{ color: "#0f3d4e" }}>{recommendations[0].doctor.name}</strong>
              <div style={{ fontSize: 13, color: "#374151" }}>Score: {Math.round(recommendations[0].norm * 100)}%</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {recommendations.slice(0, 3).map((r, i) => (
              <div key={i} style={{ background: "white", padding: 10, borderRadius: 10, minWidth: 180, boxShadow: "0 6px 20px rgba(0,0,0,0.06)" }}>
                <div style={{ fontWeight: 700 }}>{r.doctor.name}</div>
                <div style={{ fontSize: 12, color: "#374151" }}>Why: {r.reasons.slice(0,2).join(", ") || "Matches symptoms"}</div>
                <div style={{ fontSize: 12, color: "#10b981" }}>Score: {Math.round(r.norm * 100)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOCTOR CARDS */}
      <div
        style={{
          marginTop: 20,
          display: "flex",
          flexWrap: "wrap",
          gap: 20,
          justifyContent: "center",
        }}
      >
        {filteredDoctors.map((doc) => {
          // find recommendation entry if exists
          const rec = recommendations.find((r) => r.doctor.name === doc.name);
          const isTop = rec && recommendations[0].doctor.name === doc.name;

          return (
            <div
              key={doc.name}
              style={{
                ...doctorCard,
                border: isTop ? "2px solid #0ea5a0" : "1px solid rgba(15,61,78,0.06)",
                boxShadow: isTop ? "0 12px 40px rgba(14,165,160,0.12)" : doctorCard.boxShadow,
                transform: "scale(1)",
              }}
            >
              <img
                src={doc.img}
                alt={doc.name}
                style={{
                  width: 90,
                  borderRadius: "50%",
                  marginBottom: 8,
                  border: "3px solid #14b8a6",
                }}
              />

              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f3d4e" }}>{doc.name}</h3>
              <p style={{ color: "#0ea5a0", fontWeight: 600, margin: 4 }}>{doc.specialization}</p>
              <p style={{ margin: "4px 0" }}>Experience: {doc.experience}</p>
              <p style={{ margin: "4px 0" }}>⭐ {doc.rating} • ₹{doc.fee}</p>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, marginBottom: 8 }}>
                {doc.tags.slice(0, 4).map((t) => (
                  <span key={t} style={tagStyle}>{t}</span>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  style={bookBtn}
                  onClick={() => navigate("/appointment", { state: { doctor: doc.name } })}
                >
                  Book Appointment
                </button>

                <button
                  style={viewBtn}
                  onClick={() => setSelectedDoctor(doc)}
                >
                  View Details
                </button>
              </div>

              {/* If doctor is recommended show small badge */}
              {rec && (
                <div style={{ marginTop: 10, fontWeight: 700, color: "#065f46" }}>
                  Recommended • Score: {Math.round(rec.norm * 100)}%
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DETAILS MODAL */}
      {selectedDoctor && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h2>{selectedDoctor.name}</h2>
            <img
              src={selectedDoctor.img}
              alt="doctor"
              style={{ width: 120, borderRadius: "50%", margin: "12px auto" }}
            />
            <p><strong>Specialization:</strong> {selectedDoctor.specialization}</p>
            <p><strong>Experience:</strong> {selectedDoctor.experience}</p>
            <p><strong>Rating:</strong> ⭐ {selectedDoctor.rating}</p>
            <p><strong>Fee:</strong> ₹{selectedDoctor.fee}</p>

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button style={bookBtn} onClick={() => navigate("/appointment", { state: { doctor: selectedDoctor.name } })}>
                Book Appointment
              </button>
              <button style={closeBtn} onClick={() => setSelectedDoctor(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ===== Styles ===== */
const doctorCard = {
  background: "white",
  padding: 18,
  width: 260,
  borderRadius: 14,
  boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
  textAlign: "center",
  transition: "transform 0.18s ease, box-shadow 0.18s ease",
};

const tagStyle = {
  background: "#e6fffa",
  padding: "6px 8px",
  borderRadius: 8,
  fontSize: 12,
  color: "#0f766e",
};

const bookBtn = {
  background: "linear-gradient(135deg, #0ea5a0, #14b8a6)",
  color: "white",
  border: "none",
  padding: "8px 10px",
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: 700,
  flex: 1,
};

const viewBtn = {
  background: "#e5f9f7",
  color: "#0f766e",
  border: "1px solid #0ea5a0",
  padding: "8px 10px",
  borderRadius: 8,
  cursor: "pointer",
  flex: 1,
};

const closeBtn = {
  marginTop: 8,
  background: "red",
  color: "white",
  border: "none",
  padding: "8px 12px",
  borderRadius: 8,
  cursor: "pointer",
};

const modalOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const modalBox = {
  background: "white",
  padding: 20,
  width: 360,
  borderRadius: 12,
  textAlign: "center",
  boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
};

export default Doctors;
