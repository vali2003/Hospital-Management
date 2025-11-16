import { useState, useContext } from "react";
import { DataContext } from "../context/DataContext";
import jsPDF from "jspdf";

export default function Billing() {
  const { billing, setBilling, addNotification } = useContext(DataContext);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [selectedBills, setSelectedBills] = useState([]);

  // Parse currency safely
  const parseAmount = (amount) => {
    if (!amount) return 0;
    if (typeof amount === "number") return amount;
    const parsed = parseFloat(amount.toString().replace(/₹|,/g, ""));
    return isNaN(parsed) ? 0 : parsed;
  };

  // Filter + sort logic
  const filtered = billing.filter(
    (b) =>
      b.Patient.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter ? b.Status === statusFilter : true)
  );

  const sorted = [...filtered].sort((a, b) => {
    if (!sortKey) return 0;
    if (sortKey === "Amount") return parseAmount(a.Amount) - parseAmount(b.Amount);
    if (sortKey === "Date") return new Date(a.Date) - new Date(b.Date);
    return a[sortKey] > b[sortKey] ? 1 : -1;
  });

  // Toggle status
  const togglePaid = (patient) => {
    setBilling(
      billing.map((b) =>
        b.Patient === patient
          ? { ...b, Status: b.Status === "Paid" ? "Pending" : "Paid" }
          : b
      )
    );
    addNotification(`Billing status updated for ${patient}`);
  };

  // Bulk mark paid
  const toggleBulkPaid = () => {
    if (selectedBills.length === 0) return;
    setBilling(
      billing.map((b) =>
        selectedBills.includes(b.Patient) ? { ...b, Status: "Paid" } : b
      )
    );
    selectedBills.forEach((p) => addNotification(`Billing marked paid for ${p}`));
    setSelectedBills([]);
  };

  // CSV download
  const downloadCSV = () => {
    const csvHeader = ["Patient,Amount,Date,Status"];
    const csvRows = sorted.map((b) =>
      [b.Patient, b.Amount, b.Date, b.Status].join(",")
    );
    const csvContent = [...csvHeader, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "billing_report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // ✅ PDF download (without autoTable)
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Billing Report", 14, 15);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 25);

    let y = 40;
    doc.text("Patient", 14, y);
    doc.text("Amount", 70, y);
    doc.text("Date", 120, y);
    doc.text("Status", 170, y);

    y += 8;
    sorted.forEach((b) => {
      doc.text(b.Patient, 14, y);
      doc.text(String(b.Amount), 70, y);
      doc.text(b.Date, 120, y);
      doc.text(b.Status, 170, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save("billing_report.pdf");
  };

  // Analytics
  const totalRevenue = billing.reduce((sum, b) => sum + parseAmount(b.Amount), 0);
  const paidRevenue = billing
    .filter((b) => b.Status === "Paid")
    .reduce((sum, b) => sum + parseAmount(b.Amount), 0);
  const pendingRevenue = totalRevenue - paidRevenue;

  const paidPercent = totalRevenue ? Math.round((paidRevenue / totalRevenue) * 100) : 0;
  const pendingPercent = 100 - paidPercent;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-primary">Billing Dashboard</h2>

      {/* Filters */}
      <div className="row g-2 mb-4 align-items-center">
        <div className="col-md-3">
          <input
            className="form-control"
            placeholder="Search patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-3">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="col-md-2">
          <select
            className="form-select"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value)}
          >
            <option value="">Sort By</option>
            <option value="Amount">Amount</option>
            <option value="Date">Date</option>
          </select>
        </div>

        <div className="col-md-4 text-end">
          <button className="btn btn-success me-2" onClick={toggleBulkPaid}>
            ✅ Mark Paid
          </button>
          <button className="btn btn-primary me-2" onClick={downloadCSV}>
            ⬇️ CSV
          </button>
          <button className="btn btn-danger" onClick={downloadPDF}>
            📄 PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive shadow-sm rounded">
        <table className="table table-hover align-middle">
          <thead className="table-primary">
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={selectedBills.length === sorted.length && sorted.length > 0}
                  onChange={(e) =>
                    e.target.checked
                      ? setSelectedBills(sorted.map((b) => b.Patient))
                      : setSelectedBills([])
                  }
                />
              </th>
              <th>Patient</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((b, i) => (
              <tr key={i}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedBills.includes(b.Patient)}
                    onChange={(e) =>
                      e.target.checked
                        ? setSelectedBills([...selectedBills, b.Patient])
                        : setSelectedBills(
                            selectedBills.filter((p) => p !== b.Patient)
                          )
                    }
                  />
                </td>
                <td>{b.Patient}</td>
                <td>₹{b.Amount}</td>
                <td>{b.Date}</td>
                <td>
                  <span
                    className={`badge ${
                      b.Status === "Paid"
                        ? "bg-success"
                        : "bg-warning text-dark"
                    }`}
                  >
                    {b.Status}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => togglePaid(b.Patient)}
                  >
                    Toggle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Analytics Section */}
      <div className="mt-5 p-4 bg-light rounded shadow-sm">
        <h5 className="fw-bold mb-3 text-secondary">Revenue Analytics</h5>
        <div className="d-flex justify-content-around mb-3">
          <div><strong>Total Revenue:</strong> ₹{totalRevenue}</div>
          <div><strong>Paid:</strong> ₹{paidRevenue}</div>
          <div><strong>Pending:</strong> ₹{pendingRevenue}</div>
        </div>

        {/* Progress Bars */}
        <div className="mt-3">
          <div className="fw-semibold">Paid {paidPercent}%</div>
          <div className="progress mb-3" style={{ height: "10px" }}>
            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{ width: `${paidPercent}%` }}
            />
          </div>

          <div className="fw-semibold">Pending {pendingPercent}%</div>
          <div className="progress" style={{ height: "10px" }}>
            <div
              className="progress-bar bg-warning"
              role="progressbar"
              style={{ width: `${pendingPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
