import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

export default function Navbar() {
  return (
    <nav
      className={`navbar navbar-expand-lg shadow-sm`}
    >
      <div className="container-fluid">
        {/* Brand */}
        <Link className="navbar-brand fw-bold" to="/dashboard">
          🏥 Hospital Management
        </Link>

        {/* Toggle Button for Mobile */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/dashboard">
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/doctors">
                Doctors
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/patients">
                Patients
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/appointments">
                Appointments
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/billing">
                Billing
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/reports">
                Reports
              </Link>
            </li>
               <li className="nav-item">
              <Link className="nav-link" to="/resourceTracker">
                resourceTracker
              </Link>
            </li>
               <li className="nav-item">
              <Link className="nav-link" to="/patientRisk">
                PatientRis
              </Link>
            </li>
               <li className="nav-item">
              <Link className="nav-link" to="/AppointmentHeatmap">
                AppointmentHeatmap
              </Link>
            </li>
            
               <li className="nav-item">
              <Link className="nav-link" to="/Notifications">
                Notifications
              </Link>
            </li>
          </ul>

          
        </div>
      </div>
    </nav>
  );
}
