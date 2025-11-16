// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Doctors from "./pages/Doctors";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Billing from "./pages/Billing";
import Reports from "./pages/Reports";
import { DataProvider } from "./context/DataContext";
import ResourceTracker from "./pages/ResourceTracker";
import Notifications from "./pages/Notifications";
import AppointmentHeatmap from "./pages/AppointmentHeatmap";
import PatientRisk from "./pages/PatientRisk";

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <div className="min-vh-100">
          {/* Sidebar/Navbar */}
          <Navbar />

          <div className="flex-grow-1">
            {/* Top Header */}
            <Header />

            {/* Main Content */}
            <main className="p-4">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/doctors" element={<Doctors />} />
                <Route path="/patients" element={<Patients />} />
                <Route path="/appointments" element={<Appointments />} />
                <Route path="/billing" element={<Billing />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/resourceTracker" element={<ResourceTracker />} />
                <Route path="/patientRisk" element={<PatientRisk />} />
                <Route path="/appointmentHeatmap" element={<AppointmentHeatmap />} />
                <Route path="/notifications" element={<Notifications />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}
