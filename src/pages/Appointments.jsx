import { useState, useContext } from "react";
import { DataContext } from "../context/DataContext";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function Appointments() {
  const { appointments, setAppointments, addNotification } = useContext(DataContext);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newAppointment, setNewAppointment] = useState({
    Patient: "",
    Doctor: "",
    Date: "",
    Time: "",
    Status: "Pending",
  });

  // 🔍 Filter + sort logic
  const filteredAppointments = appointments.filter(
    (a) =>
      a.Patient.toLowerCase().includes(search.toLowerCase()) ||
      a.Doctor.toLowerCase().includes(search.toLowerCase()) ||
      a.Status.toLowerCase().includes(search.toLowerCase()) ||
      a.Date.includes(search)
  );

  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    if (!sortKey) return 0;
    return a[sortKey] > b[sortKey] ? 1 : -1;
  });

  // 🎨 Badge color by status
  const getBadgeColor = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-success";
      case "pending":
        return "bg-warning text-dark";
      case "cancelled":
        return "bg-danger";
      default:
        return "bg-secondary";
    }
  };

  // ➕ Add new appointment
  const addAppointment = () => {
    if (!newAppointment.Patient || !newAppointment.Doctor || !newAppointment.Date || !newAppointment.Time) {
      alert("Please fill in all fields!");
      return;
    }
    setAppointments([...appointments, newAppointment]);
    addNotification(`Added new appointment for ${newAppointment.Patient}`);
    setNewAppointment({ Patient: "", Doctor: "", Date: "", Time: "", Status: "Pending" });
  };

  // ✏️ Update appointment
  const updateAppointment = (updated) => {
    setAppointments(
      appointments.map((a) =>
        a.Patient === updated.Patient && a.Date === updated.Date ? updated : a
      )
    );
    addNotification(`Updated appointment for ${updated.Patient}`);
  };

  // ❌ Delete appointment
  const deleteAppointment = (p, d) => {
    setAppointments(appointments.filter((a) => !(a.Patient === p && a.Date === d)));
    addNotification(`Deleted appointment for ${p}`);
  };

  // 🧾 Download PDF
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Appointments Report", 14, 15);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 23);

    doc.autoTable({
      startY: 30,
      head: [["Patient", "Doctor", "Date", "Time", "Status"]],
      body: sortedAppointments.map((a) => [
        a.Patient,
        a.Doctor,
        a.Date,
        a.Time,
        a.Status,
      ]),
      theme: "striped",
      styles: { fontSize: 10 },
      headStyles: { fillColor: [0, 123, 255] },
    });

    doc.save("Appointments_Report.pdf");
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Appointments</h2>
        <button className="btn btn-success" onClick={downloadPDF}>
          📄 Download PDF
        </button>
      </div>

      {/* 🔍 Search + Sort */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <input
          type="text"
          className="form-control w-auto"
          placeholder="Search appointments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select w-auto"
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="Patient">Patient</option>
          <option value="Doctor">Doctor</option>
          <option value="Date">Date</option>
          <option value="Status">Status</option>
        </select>
      </div>

      {/* ➕ Add Appointment */}
      <div className="card p-3 mb-4 shadow-sm">
        <h5>Add Appointment</h5>
        <div className="d-flex flex-wrap gap-2">
          <input
            className="form-control w-auto"
            placeholder="Patient Name"
            value={newAppointment.Patient}
            onChange={(e) => setNewAppointment({ ...newAppointment, Patient: e.target.value })}
          />
          <input
            className="form-control w-auto"
            placeholder="Doctor Name"
            value={newAppointment.Doctor}
            onChange={(e) => setNewAppointment({ ...newAppointment, Doctor: e.target.value })}
          />
          <input
            type="date"
            className="form-control w-auto"
            value={newAppointment.Date}
            onChange={(e) => setNewAppointment({ ...newAppointment, Date: e.target.value })}
          />
          <input
            type="time"
            className="form-control w-auto"
            value={newAppointment.Time}
            onChange={(e) => setNewAppointment({ ...newAppointment, Time: e.target.value })}
          />
          <select
            className="form-select w-auto"
            value={newAppointment.Status}
            onChange={(e) => setNewAppointment({ ...newAppointment, Status: e.target.value })}
          >
            <option>Pending</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>
          <button className="btn btn-primary" onClick={addAppointment}>
            Add
          </button>
        </div>
      </div>

      {/* 📋 Appointments Table */}
      <table className="table table-hover shadow-sm">
        <thead className="table-light">
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedAppointments.map((a, i) => (
            <tr key={i}>
              <td>{a.Patient}</td>
              <td>{a.Doctor}</td>
              <td>{a.Date}</td>
              <td>{a.Time}</td>
              <td>
                <span className={`badge ${getBadgeColor(a.Status)}`}>{a.Status}</span>
              </td>
              <td>
                <button
                  className="btn btn-sm btn-primary me-2"
                  onClick={() => setSelectedAppointment(a)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => deleteAppointment(a.Patient, a.Date)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✏️ Edit Modal */}
      {selectedAppointment && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5>Edit Appointment</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setSelectedAppointment(null)}
                  ></button>
                </div>

                <div className="modal-body">
                  <input
                    className="form-control mb-2"
                    value={selectedAppointment.Patient}
                    onChange={(e) =>
                      setSelectedAppointment({ ...selectedAppointment, Patient: e.target.value })
                    }
                  />
                  <input
                    className="form-control mb-2"
                    value={selectedAppointment.Doctor}
                    onChange={(e) =>
                      setSelectedAppointment({ ...selectedAppointment, Doctor: e.target.value })
                    }
                  />
                  <input
                    type="date"
                    className="form-control mb-2"
                    value={selectedAppointment.Date}
                    onChange={(e) =>
                      setSelectedAppointment({ ...selectedAppointment, Date: e.target.value })
                    }
                  />
                  <input
                    type="time"
                    className="form-control mb-2"
                    value={selectedAppointment.Time}
                    onChange={(e) =>
                      setSelectedAppointment({ ...selectedAppointment, Time: e.target.value })
                    }
                  />
                  <select
                    className="form-select"
                    value={selectedAppointment.Status}
                    onChange={(e) =>
                      setSelectedAppointment({ ...selectedAppointment, Status: e.target.value })
                    }
                  >
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      updateAppointment(selectedAppointment);
                      setSelectedAppointment(null);
                    }}
                  >
                    Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedAppointment(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
