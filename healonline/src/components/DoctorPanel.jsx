import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * DoctorPanel.jsx
 * Upgraded doctor dashboard with:
 * - Today's / Pending / Completed / All tabs
 * - Search & filters
 * - Inline response & prescription editing and save
 * - Video call button
 * - Simple 7-day appointments chart (SVG)
 * - Print confirmation (opens printable page)
 *
 * Data source: localStorage.appointments (frontend-only demo)
 */

const DoctorPanel = () => {
  const navigate = useNavigate();
  const doctor = JSON.parse(localStorage.getItem("user") || "{}");
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("today"); // today | pending | completed | all
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("cards"); // cards | list
  const [selected, setSelected] = useState(null); // selected appointment index (in filtered list)
  const [loading, setLoading] = useState(false);

  // load appointments for this doctor
  useEffect(() => {
    loadAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctor.email]);

  const loadAppointments = () => {
    const all = JSON.parse(localStorage.getItem("appointments") || "[]");

    // derive doctor identifier from email (existing projects used email prefix)
    const doctorNameId = doctor.email?.split("@")[0]?.toLowerCase().replace(/^dr\.?/, "dr.") || "";

    // match logic: appointment.doctor (normalized) or doctorDisplayName
    const myApps = all.filter((a) => {
      const doc1 = (a.doctor || "").toLowerCase().replace(/\s+/g, "");
      const doc2 = (a.doctorDisplayName || "").toLowerCase().replace(/\s+/g, "");
      const idNormalized = doctorNameId.replace(/\s+/g, "");
      return doc1 === idNormalized || doc2 === idNormalized || doc2 === `dr.${idNormalized.replace(/^dr\.?/, "")}`;
    });

    // sort by date (newest first). Attempt parse; if fails, keep order.
    myApps.sort((x, y) => {
      const dx = parseDateForSort(x.date);
      const dy = parseDateForSort(y.date);
      if (dx && dy) return dy - dx;
      return 0;
    });

    setAppointments(myApps);
  };

  // Helper: robust date parse (accepts a variety of stored formats)
  const parseDateForSort = (d) => {
    if (!d) return null;
    // if appointment stores dateTimeDisplay like "2025-11-30 at 14:00" or "11/30/2025, 2:00:00 PM"
    // Try Date.parse, then fallback to extracting ISO-like date prefix
    const tryParse = Date.parse(d);
    if (!isNaN(tryParse)) return new Date(tryParse).getTime();
    // try splitting " at " pattern
    const atIndex = String(d).indexOf(" at ");
    if (atIndex > -1) {
      const left = d.substring(0, atIndex).trim();
      const p = Date.parse(left);
      if (!isNaN(p)) return new Date(p).getTime();
    }
    return null;
  };

  // Save updated appointments back to localStorage and reload state
  const saveAppointmentsToStorage = (updatedAllAppointments) => {
    localStorage.setItem("appointments", JSON.stringify(updatedAllAppointments));
    loadAppointments();
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
    window.location.reload();
  };

  // Update a single appointment (by matching patientEmail+date or id)
  const updateAppointment = (appt) => {
    const all = JSON.parse(localStorage.getItem("appointments") || "[]");
    const updated = all.map((a) => {
      // prefer id if present
      if (a.id && appt.id && a.id === appt.id) return { ...a, ...appt };
      if (a.patientEmail === appt.patientEmail && a.date === appt.date) return { ...a, ...appt };
      return a;
    });
    saveAppointmentsToStorage(updated);
  };

  // Quick action handlers
  const handleMarkComplete = (appt) => {
    const updated = { ...appt, response: appt.response || "See prescription", completedAt: new Date().toLocaleString() };
    updateAppointment(updated);
    alert("Marked complete.");
  };

  const handleDelete = (appt) => {
    if (!window.confirm("Delete this appointment?")) return;
    const all = JSON.parse(localStorage.getItem("appointments") || "[]");
    const filtered = all.filter(a => !(a.id && appt.id ? a.id === appt.id : (a.patientEmail === appt.patientEmail && a.date === appt.date)));
    saveAppointmentsToStorage(filtered);
    alert("Appointment deleted.");
  };

  const handleReassign = (appt) => {
    const newDoctor = prompt("Enter new doctor display name (e.g. Dr. Arjun Mehta):");
    if (!newDoctor) return;
    const normalized = (newDoctor || "").toLowerCase().replace(/\s+/g, "");
    const updated = { ...appt, doctor: normalized, doctorDisplayName: newDoctor };
    updateAppointment(updated);
    alert("Appointment reassigned.");
  };

  // Start video call (navigate)
  const handleStartCall = (appt) => {
    // store session info and navigate to videocall route
    sessionStorage.setItem("videocall_appointment", JSON.stringify(appt));
    navigate("/videocall");
  };

  // Search & filter computed list
  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const todayKey = new Date().toLocaleDateString();

    return appointments.filter((a) => {
      // tab filtering
      if (tab === "today") {
        // check if appointment date corresponds to today (try to parse date string)
        const dt = parseDateForSort(a.date) || parseDateForSort(a.dateTimeDisplay) || null;
        if (dt) {
          const d = new Date(dt).toLocaleDateString();
          if (d !== todayKey) return false;
        } else {
          // fallback: if date string contains today's date text
          if (!String(a.date || "").includes(todayKey)) return false;
        }
      } else if (tab === "pending") {
        if (a.response || a.prescription) return false;
      } else if (tab === "completed") {
        if (!(a.response || a.prescription)) return false;
      }

      // query filter
      if (!q) return true;
      const name = (a.patientName || "").toLowerCase();
      const issue = (a.issue || "").toLowerCase();
      const email = (a.patientEmail || "").toLowerCase();
      return name.includes(q) || issue.includes(q) || email.includes(q);
    });
  }, [appointments, tab, query]);

  // Selected appointment setter (index in filteredList)
  const selectAppointment = (index) => {
    setSelected(index);
  };

  // Edit handlers for inline form — modifies object and persists on Save
  const handleFieldChange = (index, field, value) => {
    const idx = index;
    const a = { ...filteredList[idx], [field]: value };
    // We update local state copy (appointments) by replacing that appointment
    // Find original appointment in appointments array and update
    const all = JSON.parse(localStorage.getItem("appointments") || "[]");
    const updatedAll = all.map((ap) => {
      if (ap.id && a.id && ap.id === a.id) return { ...ap, ...a };
      if (ap.patientEmail === a.patientEmail && ap.date === a.date) return { ...ap, ...a };
      return ap;
    });
    localStorage.setItem("appointments", JSON.stringify(updatedAll));
    loadAppointments();
  };

  // Print / open confirmation page for appointment
  const handlePrint = (appt) => {
    const html = `
      <html><head><title>Appointment Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color:#0f3d4e }
          .card { border:1px solid #e6f7f7; padding:16px; border-radius:8px }
          h1 { color: #0ea5a0 }
          .row { display:flex; justify-content:space-between; margin-top:8px }
        </style>
      </head>
      <body>
        <h1>Appointment Confirmation</h1>
        <div class="card">
          <div><strong>Doctor:</strong> ${appt.doctorDisplayName || appt.doctor}</div>
          <div><strong>Patient:</strong> ${appt.patientName} (${appt.age}, ${appt.gender})</div>
          <div class="row"><div><strong>When:</strong> ${appt.dateTimeDisplay || appt.date || ""}</div></div>
          <div style="margin-top:8px"><strong>Issue:</strong> ${appt.issue}</div>
          <div style="margin-top:8px"><strong>Response:</strong> ${appt.response || "N/A"}</div>
          <div style="margin-top:8px"><strong>Prescription:</strong> ${appt.prescription || "N/A"}</div>
        </div>
      </body></html>
    `;
    const w = window.open("", "_blank", "width=800,height=700");
    if (!w) { alert("Popup blocked. Allow popups to print confirmation."); return; }
    w.document.write(html);
    w.document.close();
  };

  // Chart data — patients per last 7 days
  const chartData = useMemo(() => {
    const days = 7;
    const counts = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString();
      const count = appointments.filter((a) => {
        const t = parseDateForSort(a.date) || parseDateForSort(a.dateTimeDisplay);
        if (!t) return String(a.date || "").includes(key);
        return new Date(t).toLocaleDateString() === key;
      }).length;
      counts.push({ label: d.toLocaleDateString(undefined, { weekday: "short" }), count });
    }
    return counts;
  }, [appointments]);

  // Simple stats
  const totalAppointments = appointments.length;
  const pendingCount = appointments.filter(a => !(a.response || a.prescription)).length;
  const completedCount = appointments.filter(a => (a.response || a.prescription)).length;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Doctor Dashboard</h1>
          <div style={{ color: "#083344", marginTop: 6, fontWeight: 600 }}>{doctor.email ? doctor.email : "Doctor"}</div>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={styles.statBox}><div style={styles.statNumber}>{totalAppointments}</div><div style={styles.statLabel}>Total</div></div>
          <div style={styles.statBox}><div style={styles.statNumber}>{pendingCount}</div><div style={styles.statLabel}>Pending</div></div>
          <div style={styles.statBox}><div style={styles.statNumber}>{completedCount}</div><div style={styles.statLabel}>Completed</div></div>

          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Left column: profile + chart */}
        <aside style={styles.left}>
          <div style={styles.card}>
            <img src={doctor.photo || "/image6.jpg"} alt="doctor" style={styles.docPhoto} />
            <h3 style={{ margin: "8px 0" }}>{doctor.name || doctor.email?.split("@")[0] || "Doctor"}</h3>
            <div style={{ color: "#0ea5a0", fontWeight: 700 }}>{doctor.role || "Physician"}</div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 14, color: "#374151" }}>Quick actions</div>
              <button onClick={() => navigate("/videocall")} style={{ ...styles.btn, marginTop: 8 }}>Start Video Call</button>
              <button onClick={() => { navigator.clipboard?.writeText(window.location.href); alert("Dashboard link copied (demo)."); }} style={{ ...styles.btn, background: "#eef2f7", color: "#0f4b4a", marginTop: 8 }}>Share Link</button>
            </div>
          </div>

          <div style={styles.card}>
            <h4 style={{ marginTop: 0 }}>Appointments (last 7 days)</h4>
            <SmallBarChart data={chartData} />
          </div>

          <div style={styles.card}>
            <h4 style={{ marginTop: 0 }}>Filters</h4>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button onClick={() => { setTab("today"); setQuery(""); }} style={tab === "today" ? styles.tabActive : styles.tab}>Today</button>
              <button onClick={() => { setTab("pending"); setQuery(""); }} style={tab === "pending" ? styles.tabActive : styles.tab}>Pending</button>
              <button onClick={() => { setTab("completed"); setQuery(""); }} style={tab === "completed" ? styles.tabActive : styles.tab}>Completed</button>
              <button onClick={() => { setTab("all"); setQuery(""); }} style={tab === "all" ? styles.tabActive : styles.tab}>All</button>
            </div>

            <div style={{ marginTop: 10 }}>
              <label style={{ fontSize: 13, color: "#374151" }}>Search</label>
              <input placeholder="patient name or issue" value={query} onChange={(e) => setQuery(e.target.value)} style={styles.input} />
            </div>

            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button onClick={() => { setViewMode("cards"); }} style={viewMode === "cards" ? styles.smallBtnActive : styles.smallBtn}>Cards</button>
              <button onClick={() => { setViewMode("list"); }} style={viewMode === "list" ? styles.smallBtnActive : styles.smallBtn}>List</button>
              <button onClick={() => { loadAppointments(); alert("Refreshed"); }} style={styles.smallBtn}>Refresh</button>
            </div>
          </div>
        </aside>

        {/* Right column: appointments */}
        <main style={styles.main}>
          <h2 style={{ marginTop: 0, color: "#0f3d4e" }}>
            {tab === "today" ? "Today's Appointments" : tab === "pending" ? "Pending Consultations" : tab === "completed" ? "Completed Consultations" : "All Appointments"}
          </h2>

          {filteredList.length === 0 ? (
            <div style={{ textAlign: "center", marginTop: 40, color: "#374151" }}>
              No appointments found.
            </div>
          ) : (
            <>
              {viewMode === "cards" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
                  {filteredList.map((a, idx) => (
                    <AppointmentCard
                      key={a.id || `${a.patientEmail}_${idx}`}
                      appt={a}
                      onStart={() => handleStartCall(a)}
                      onSave={() => updateAppointment(a)}
                      onDelete={() => handleDelete(a)}
                      onReassign={() => handleReassign(a)}
                      onMarkComplete={() => handleMarkComplete(a)}
                      onPrint={() => handlePrint(a)}
                      onChange={(field, value) => handleFieldChange(idx, field, value)}
                    />
                  ))}
                </div>
              ) : (
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>When</th>
                      <th>Issue</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.map((a, idx) => (
                      <tr key={a.id || `${a.patientEmail}_${idx}`}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{a.patientName}</div>
                          <div style={{ color: "#6b7280", fontSize: 13 }}>{a.patientEmail}</div>
                        </td>
                        <td style={{ minWidth: 140 }}>{a.dateTimeDisplay || a.date}</td>
                        <td style={{ maxWidth: 220 }}>{a.issue}</td>
                        <td>{(a.response || a.prescription) ? <span style={{ color: "#0f766e", fontWeight: 700 }}>Completed</span> : <span style={{ color: "#f97316", fontWeight: 700 }}>Pending</span>}</td>
                        <td>
                          <div style={{ display: "flex", gap: 8 }}>
                            <button onClick={() => handleStartCall(a)} style={styles.actionBtn}>Call</button>
                            <button onClick={() => { setSelected(idx); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={styles.actionBtn}>Open</button>
                            <button onClick={() => handleDelete(a)} style={{ ...styles.actionBtn, background: "#fee2e2", color: "#9b1c1c" }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* Detail drawer (selected appointment in filteredList) */}
          {selected !== null && filteredList[selected] && (
            <div style={styles.detail}>
              <h3 style={{ marginTop: 0 }}>Appointment Details</h3>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div style={{ fontWeight: 800 }}>{filteredList[selected].patientName}</div>
                  <div style={{ color: "#6b7280", marginTop: 6 }}>{filteredList[selected].patientEmail}</div>
                  <div style={{ marginTop: 8 }}><strong>When:</strong> {filteredList[selected].dateTimeDisplay || filteredList[selected].date}</div>
                  <div style={{ marginTop: 8 }}><strong>Issue:</strong> {filteredList[selected].issue}</div>
                </div>

                <div style={{ flex: 1, minWidth: 320 }}>
                  <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Response</label>
                  <textarea value={filteredList[selected].response || ""} onChange={(e) => handleFieldChange(selected, "response", e.target.value)} rows="3" style={styles.textarea} />
                  <label style={{ display: "block", fontWeight: 700, marginTop: 8 }}>Prescription</label>
                  <textarea value={filteredList[selected].prescription || ""} onChange={(e) => handleFieldChange(selected, "prescription", e.target.value)} rows="3" style={styles.textarea} />

                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <button onClick={() => updateAppointment(filteredList[selected])} style={styles.btn}>Save</button>
                    <button onClick={() => handleMarkComplete(filteredList[selected])} style={{ ...styles.btn, background: "#0f766e" }}>Mark Complete</button>
                    <button onClick={() => handleDelete(filteredList[selected])} style={{ ...styles.btn, background: "#fee2e2", color: "#9b1c1c" }}>Delete</button>
                    <button onClick={() => handlePrint(filteredList[selected])} style={{ ...styles.btn, background: "#eef2f7", color: "#0f4b4a" }}>Print</button>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <button onClick={() => setSelected(null)} style={{ ...styles.smallBtn, marginTop: 8 }}>Close</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

/* ========== Child components & helpers ========== */

const AppointmentCard = ({ appt, onStart, onSave, onDelete, onReassign, onMarkComplete, onPrint, onChange }) => {
  const [response, setResponse] = useState(appt.response || "");
  const [prescription, setPrescription] = useState(appt.prescription || "");
  useEffect(() => { setResponse(appt.response || ""); setPrescription(appt.prescription || ""); }, [appt]);

  const saveLocal = () => {
    const updated = { ...appt, response, prescription };
    // persist
    const all = JSON.parse(localStorage.getItem("appointments") || "[]");
    const updatedAll = all.map(a => (a.id && updated.id ? a.id === updated.id : (a.patientEmail === updated.patientEmail && a.date === updated.date)) ? { ...a, ...updated } : a);
    localStorage.setItem("appointments", JSON.stringify(updatedAll));
    // callback
    onSave && onSave();
  };

  return (
    <div style={{ background: "white", padding: 14, borderRadius: 12, boxShadow: "0 8px 25px rgba(0,0,0,0.06)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 8, background: "#f1f9f8", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#0f766e" }}>
          {appt.patientName ? appt.patientName.split(" ").map(s=>s[0]).slice(0,2).join("") : "P"}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800 }}>{appt.patientName}</div>
          <div style={{ color: "#6b7280", fontSize: 13 }}>{appt.patientEmail} • {appt.age} • {appt.gender}</div>
          <div style={{ marginTop: 6, color: "#374151" }}><strong>When:</strong> {appt.dateTimeDisplay || appt.date}</div>
          <div style={{ marginTop: 6 }}>{appt.issue}</div>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        <label style={{ fontWeight: 700 }}>Response</label>
        <textarea value={response} onChange={(e) => setResponse(e.target.value)} rows={2} style={styles.cardTextarea} />
        <label style={{ fontWeight: 700, marginTop: 8 }}>Prescription</label>
        <textarea value={prescription} onChange={(e) => setPrescription(e.target.value)} rows={2} style={styles.cardTextarea} />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button onClick={() => { saveLocal(); onMarkComplete && onMarkComplete(); }} style={styles.smallAction}>Save & Complete</button>
        <button onClick={() => { saveLocal(); onStart && onStart(); }} style={styles.smallAction}>Start Call</button>
        <button onClick={() => onReassign && onReassign()} style={styles.smallActionAlt}>Reassign</button>
        <button onClick={() => onDelete && onDelete()} style={{ ...styles.smallActionAlt, background: "#fee2e2", color: "#9b1c1c" }}>Delete</button>
        <button onClick={() => onPrint && onPrint()} style={styles.smallAction}>Print</button>
      </div>
    </div>
  );
};

// tiny SVG bar chart
const SmallBarChart = ({ data = [] }) => {
  const max = Math.max(...data.map(d => d.count), 1);
  const width = 240;
  const height = 100;
  const barW = Math.floor(width / data.length) - 6;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      {data.map((d, i) => {
        const h = Math.round((d.count / max) * (height - 30));
        const x = i * (barW + 6) + 8;
        const y = height - h - 16;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={h} rx="4" fill="#0ea5a0" />
            <text x={x + barW / 2} y={height - 4} fontSize="10" textAnchor="middle" fill="#374151">{d.label}</text>
            <text x={x + barW / 2} y={y - 4} fontSize="10" textAnchor="middle" fill="#0f3d4e">{d.count}</text>
          </g>
        );
      })}
    </svg>
  );
};

/* ========== Styles ========== */
const styles = {
  page: { minHeight: "100vh", background: "linear-gradient(135deg,#e6f7f7,#ffffff)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: 18, gap: 12 },
  statBox: { background: "white", padding: 10, borderRadius: 10, textAlign: "center", minWidth: 84 },
  statNumber: { fontWeight: 800, fontSize: 18, color: "#0f3d4e" },
  statLabel: { fontSize: 12, color: "#6b7280" },
  logoutBtn: { background: "#ffffff", border: "1px solid #e6f7f7", padding: "8px 12px", borderRadius: 10, cursor: "pointer" },

  container: { display: "grid", gridTemplateColumns: "300px 1fr", gap: 18, padding: 18 },
  left: { display: "flex", flexDirection: "column", gap: 12 },
  main: { minHeight: 400 },

  card: { background: "white", padding: 14, borderRadius: 12, boxShadow: "0 8px 25px rgba(0,0,0,0.06)" },
  docPhoto: { width: 120, height: 120, borderRadius: 12, objectFit: "cover", border: "3px solid #14b8a6" },

  btn: { background: "linear-gradient(135deg,#0ea5a0,#14b8a6)", color: "white", border: "none", padding: "10px 12px", borderRadius: 8, cursor: "pointer", fontWeight: 700, width: "100%" },
  smallBtn: { padding: "8px 10px", borderRadius: 8, border: "1px solid #e6f7f7", background: "white", cursor: "pointer" },
  smallBtnActive: { padding: "8px 10px", borderRadius: 8, border: "1px solid #0ea5a0", background: "#e6fffa", cursor: "pointer" },

  tab: { padding: "8px 10px", borderRadius: 8, border: "1px dashed #e6f7f7", background: "white", cursor: "pointer" },
  tabActive: { padding: "8px 10px", borderRadius: 8, border: "1px solid #0ea5a0", background: "#ecfeff", cursor: "pointer" },

  input: { width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e6f7f7", marginTop: 6 },
  textarea: { width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e6f7f7", minHeight: 90 },
  cardTextarea: { width: "100%", padding: 8, borderRadius: 8, border: "1px solid #eef2f7", minHeight: 44 },

  table: { width: "100%", borderCollapse: "collapse", marginTop: 12, background: "white", borderRadius: 8, overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.06)" },
  actionBtn: { padding: "6px 8px", borderRadius: 8, border: "1px solid #e6f7f7", background: "white", cursor: "pointer" },

  detail: { marginTop: 18, background: "white", padding: 14, borderRadius: 12, boxShadow: "0 8px 25px rgba(0,0,0,0.06)" },

  smallAction: { padding: "8px 10px", borderRadius: 8, border: "none", background: "#0ea5a0", color: "white", cursor: "pointer", fontWeight: 700 },
  smallActionAlt: { padding: "8px 10px", borderRadius: 8, border: "1px solid #e6f7f7", background: "white", cursor: "pointer", fontWeight: 700 }
};

export default DoctorPanel;
