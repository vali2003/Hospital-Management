import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function ResourceTracker() {
  const [resources, setResources] = useState({
    ICU: 10,
    General: 50,
    Ventilators: 5,
    OxygenBeds: 8,
  });

  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // 🔄 Simulate live updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setResources((prev) => {
        const updated = {
          ICU: Math.max(0, prev.ICU - Math.floor(Math.random() * 2)),
          General: Math.max(0, prev.General - Math.floor(Math.random() * 3)),
          Ventilators: Math.max(0, prev.Ventilators - Math.floor(Math.random() * 1)),
          OxygenBeds: Math.max(0, prev.OxygenBeds - Math.floor(Math.random() * 1)),
        };

        // Push update to history (for chart)
        setHistory((h) => [...h.slice(-9), { time: new Date().toLocaleTimeString(), ...updated }]);

        // Check for low-resource alerts
        Object.keys(updated).forEach((key) => {
          if (updated[key] <= 2 && !alerts.includes(key)) {
            setAlerts((a) => [...a, key]);
            new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg")
              .play()
              .catch(() => {});
          }
        });

        return updated;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [alerts]);

  const getCardColor = (count) => {
    if (count === 0) return "bg-danger";
    if (count <= 5) return "bg-warning text-dark";
    return "bg-success";
  };

  return (
    <div className="container-fluid">
      <h2 className="mb-4 text-center">🏥 Live Hospital Resource Monitor</h2>

      {/* Resource Cards */}
      <div className="row g-3 mb-4">
        {Object.keys(resources).map((key) => (
          <div className="col-md-3 col-sm-6" key={key}>
            <div
              className={`card text-white shadow-lg border-0 ${getCardColor(resources[key])}`}
              style={{ transition: "transform 0.2s ease" }}
            >
              <div className="card-body text-center">
                <h5 className="card-title fw-bold">{key}</h5>
                <p className="card-text fs-3 mb-0">{resources[key]}</p>
                <small>
                  {resources[key] === 0
                    ? "⚠️ Fully Occupied"
                    : resources[key] <= 5
                    ? "🟡 Limited Availability"
                    : "🟢 Available"}
                </small>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 📊 Live Resource Usage Chart */}
      <div className="card shadow-sm p-3">
        <h5 className="text-center mb-3">Live Resource Usage Trend (Last 10 updates)</h5>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={history}>
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="ICU" fill="#dc3545" />
            <Bar dataKey="General" fill="#198754" />
            <Bar dataKey="Ventilators" fill="#0d6efd" />
            <Bar dataKey="OxygenBeds" fill="#ffc107" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ⚠️ Alerts */}
      {alerts.length > 0 && (
        <div className="alert alert-danger mt-4 shadow-sm">
          <strong>⚠️ Low Resource Alert:</strong> {alerts.join(", ")} running low!
        </div>
      )}
    </div>
  );
}
