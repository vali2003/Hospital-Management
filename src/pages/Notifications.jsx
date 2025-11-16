import React, { useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";

export default function Notifications({ maxNotifications = 6, intervalTime = 7000 }) {
  const [notifications, setNotifications] = useState([
    { id: 1, type: "info", icon: "bi-person-plus", message: "New patient registered: Ravi Kumar", time: new Date() },
    { id: 2, type: "success", icon: "bi-check-circle", message: "Appointment completed: Anjali Mehta", time: new Date() }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const types = [
        { type: "info", icon: "bi-person-plus", text: "New patient check-in" },
        { type: "success", icon: "bi-check-circle", text: "Appointment completed" },
        { type: "warning", icon: "bi-cash-stack", text: "Pending payment" },
        { type: "danger", icon: "bi-exclamation-triangle", text: "High-risk alert" }
      ];

      const random = types[Math.floor(Math.random() * types.length)];
      const patients = ["Ravi Kumar", "Anjali Mehta", "Rahul Sharma", "Sneha Rao", "Deepak Verma", "Priya Nair"];
      const patient = patients[Math.floor(Math.random() * patients.length)];

      const newNotification = {
        id: Date.now(),
        type: random.type,
        icon: random.icon,
        message: `${random.text}: ${patient}`,
        time: new Date()
      };

      setNotifications(prev => [newNotification, ...prev].slice(0, maxNotifications));
    }, intervalTime);

    return () => clearInterval(interval);
  }, [maxNotifications, intervalTime]);

  const getAlertClass = (type) => {
    switch (type) {
      case "success": return "alert-success";
      case "warning": return "alert-warning";
      case "danger": return "alert-danger";
      default: return "alert-info";
    }
  };

  const timeAgo = (date) => {
    const diff = Math.floor((new Date() - new Date(date)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <div className="mb-4 p-3 bg-white rounded shadow-sm">
      <h5 className="mb-3"><i className="bi bi-bell-fill text-primary me-2"></i>Live Notifications</h5>
      <div className="d-flex flex-column gap-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`alert ${getAlertClass(n.type)} d-flex align-items-center justify-content-between p-2`}
          >
            <div className="d-flex align-items-center">
              <i className={`bi ${n.icon} fs-5 me-2`}></i>
              <span>{n.message}</span>
            </div>
            <small className="text-muted ms-2">{timeAgo(n.time)}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
