// src/pages/Dashboard.jsx
import { useContext, useEffect, useState } from "react";
import { DataContext } from "../context/DataContext";
import StatsCard from "../components/StatsCard";
import Chart from "../components/Chart";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const { patients, doctors, appointments, billing, notifications, resources } = useContext(DataContext);

  const [liveAppointments, setLiveAppointments] = useState(appointments);
  const [liveBilling, setLiveBilling] = useState(billing);
  const [alertToggle, setAlertToggle] = useState(false);

  // Browser notification permission request
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Safe parse
  const parseAmount = (amount) => {
    if (!amount) return 0;
    if (typeof amount === "number") return amount;
    const parsed = parseFloat(amount.toString().replace(/₹|,/g, ""));
    return isNaN(parsed) ? 0 : parsed;
  };

  // Simulate live updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setAlertToggle(prev => !prev);

      // Random new appointment
      const randomPatient = patients[Math.floor(Math.random() * patients.length)];
      const randomDoctor = doctors[Math.floor(Math.random() * doctors.length)];
      const now = new Date();
      const newAppt = {
        Patient: randomPatient.Name,
        Doctor: randomDoctor.Name,
        Date: now.toISOString().split("T")[0],
        Time: `${now.getHours()}:${now.getMinutes()}`,
        Status: "Scheduled"
      };
      setLiveAppointments(prev => [newAppt, ...prev]);

      // Random billing update
      const newBillAmount = Math.floor(Math.random() * 5000 + 1000);
      const newBill = {
        Patient: randomPatient.Name,
        Amount: newBillAmount,
        Date: now.toISOString().split("T")[0],
        Status: "Pending"
      };
      setLiveBilling(prev => [newBill, ...prev]);

      // Browser notification for high-risk patients
      if (randomPatient.Condition.toLowerCase().includes("critical") && "Notification" in window && Notification.permission === "granted") {
        new Notification("High-Risk Patient Alert!", {
          body: `${randomPatient.Name} is in critical condition.`,
          icon: "/alert-icon.png", // optional icon
        });
      }

    }, 5000);

    return () => clearInterval(interval);
  }, [patients, doctors]);

  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  const todayAppointments = liveAppointments.filter(a => a.Date === new Date().toISOString().split("T")[0]).length;
  const revenue = liveBilling.reduce((sum, b) => sum + parseAmount(b.Amount), 0);
  const upcoming = liveAppointments.slice(0, 5);

  const totalBeds = resources?.beds?.total || 0;
  const occupiedBeds = resources?.beds?.occupied || 0;
  const icuBeds = resources?.icu?.total || 0;
  const icuOccupied = resources?.icu?.occupied || 0;

  const highRiskPatients = patients.filter(p => p.Condition.toLowerCase().includes("critical"));

  return (
    <div>
      <h2 className="mb-4">Hospital Dashboard (Live Alerts & Notifications)</h2>

      {/* Quick Stats */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <StatsCard title="Patients" value={totalPatients} color="bg-primary" onClick={() => navigate('/patients')} />
        </div>
        <div className="col-md-3">
          <StatsCard title="Doctors" value={totalDoctors} color="bg-success" onClick={() => navigate('/doctors')} />
        </div>
        <div className="col-md-3">
          <StatsCard title="Appointments Today" value={todayAppointments} color="bg-warning" onClick={() => navigate('/appointments')} />
        </div>
        <div className="col-md-3">
          <StatsCard title="Revenue" value={`₹${revenue}`} color="bg-danger" />
        </div>
      </div>

      {/* Resource Tracker */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="p-3 bg-white rounded shadow-sm">
            <h5>Beds Occupancy</h5>
            <div className="progress mb-2">
              <div className="progress-bar bg-info" style={{ width: `${(occupiedBeds / totalBeds) * 100}%` }}>
                {occupiedBeds}/{totalBeds} Beds Occupied
              </div>
            </div>
            <div className="progress">
              <div className="progress-bar bg-danger" style={{ width: `${(icuOccupied / icuBeds) * 100}%` }}>
                {icuOccupied}/{icuBeds} ICU Beds Occupied
              </div>
            </div>
          </div>
        </div>

        {/* High-Risk Patients Alert */}
        <div className="col-md-6">
          <div className="p-3 bg-light rounded shadow-sm">
            <h5>High-Risk Patients</h5>
            <ul className="list-group">
              {highRiskPatients.length > 0 ? highRiskPatients.slice(0,5).map((p,i)=>(
                <li key={i} className={`list-group-item ${alertToggle ? 'bg-danger text-white' : ''}`}>
                  {p.Name} - {p.Condition}
                </li>
              )) : (
                <li className="list-group-item text-muted">No high-risk patients</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Weekly Appointments Chart */}
      <div className="p-3 bg-white rounded shadow-sm mb-4">
        <h5>Weekly Appointments</h5>
        <Chart appointments={liveAppointments} />
      </div>

      {/* Upcoming Appointments */}
      <div className="mb-4 p-3 bg-white rounded shadow-sm">
        <h5>Upcoming Appointments</h5>
        <ul className="list-group">
          {upcoming.map((a,i)=>(
            <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
              {a.Patient} with {a.Doctor} on {a.Date} at {a.Time}
              <span className={`badge ${a.Status==='Completed'?'bg-success': a.Status==='Scheduled'?'bg-primary':'bg-warning'}`}>
                {a.Status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
