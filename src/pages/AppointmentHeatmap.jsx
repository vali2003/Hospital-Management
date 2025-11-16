import { useState, useEffect } from "react";
import appointmentsData from "../data/appointmentsData";
import doctorsData from "../data/doctorsData";

export default function AppointmentHeatmap() {
  const [selectedDoctor, setSelectedDoctor] = useState("All");
  const [heatmapData, setHeatmapData] = useState({});
  const [tooltip, setTooltip] = useState({ visible: false, text: "", x: 0, y: 0 });

  useEffect(() => {
    const data = {};
    const today = new Date();

    // Last 7 days
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      return d.toISOString().split("T")[0];
    }).reverse();

    // Initialize
    weekDays.forEach(day => {
      for (let hour = 0; hour < 24; hour++) {
        data[`${day}-${hour}`] = 0;
      }
    });

    // Filter & Count appointments
    appointmentsData.forEach(a => {
      if (weekDays.includes(a.Date)) {
        if (selectedDoctor === "All" || a.Doctor === selectedDoctor) {
          const hour = parseInt(a.Time.split(":")[0]);
          const key = `${a.Date}-${hour}`;
          data[key] = (data[key] || 0) + 1;
        }
      }
    });

    setHeatmapData(data);
  }, [selectedDoctor]);

  const getColor = (count) => {
    if (count === 0) return "#e0e0e0";
    if (count <= 1) return "#a5d6a7";
    if (count <= 3) return "#ffb74d";
    if (count <= 6) return "#ef5350";
    return "#b71c1c";
  };

  const today = new Date();
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  return (
    <div className="p-4 bg-white rounded shadow-sm position-relative">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">📅 Appointment Heatmap (7-Day Overview)</h5>

        {/* Doctor Filter Dropdown */}
        <select
          className="form-select w-auto"
          value={selectedDoctor}
          onChange={(e) => setSelectedDoctor(e.target.value)}
        >
          <option value="All">All Doctors</option>
          {doctorsData.map((doc) => (
            <option key={doc.id} value={doc.Name}>
              {doc.Name}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "100px repeat(24, 1fr)",
          gap: "2px",
          alignItems: "center",
        }}
      >
        <div></div>
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} style={{ fontSize: "10px", textAlign: "center" }}>
            {h}
          </div>
        ))}

        {weekDays.map((day) => (
          <>
            <div
              key={day}
              style={{
                fontSize: "11px",
                fontWeight: "bold",
                textAlign: "right",
                paddingRight: "5px",
              }}
            >
              {day}
            </div>
            {Array.from({ length: 24 }, (_, hour) => {
              const key = `${day}-${hour}`;
              const count = heatmapData[key] || 0;
              return (
                <div
                  key={hour}
                  onMouseEnter={(e) =>
                    setTooltip({
                      visible: true,
                      text: `${day} — ${hour}:00 → ${count} appointments`,
                      x: e.clientX + 10,
                      y: e.clientY - 20,
                    })
                  }
                  onMouseLeave={() => setTooltip({ visible: false })}
                  style={{
                    width: "22px",
                    height: "22px",
                    backgroundColor: getColor(count),
                    borderRadius: "3px",
                    transition: "all 0.3s",
                    cursor: "pointer",
                  }}
                />
              );
            })}
          </>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip.visible && (
        <div
          style={{
            position: "fixed",
            top: tooltip.y,
            left: tooltip.x,
            background: "rgba(0,0,0,0.75)",
            color: "#fff",
            padding: "4px 8px",
            borderRadius: "4px",
            fontSize: "12px",
            zIndex: 1000,
          }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 text-center">
        <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap">
          <span style={{ width: 15, height: 15, background: "#e0e0e0", borderRadius: 3 }}></span> None
          <span style={{ width: 15, height: 15, background: "#a5d6a7", borderRadius: 3 }}></span> Low
          <span style={{ width: 15, height: 15, background: "#ffb74d", borderRadius: 3 }}></span> Medium
          <span style={{ width: 15, height: 15, background: "#ef5350", borderRadius: 3 }}></span> High
          <span style={{ width: 15, height: 15, background: "#b71c1c", borderRadius: 3 }}></span> Very High
        </div>
      </div>
    </div>
  );
}
