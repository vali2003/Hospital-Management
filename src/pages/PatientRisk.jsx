import { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import patientRiskData from "../data/patientRiskData";

export default function PatientRisk() {
  const [patients, setPatients] = useState(patientRiskData);
  const [search, setSearch] = useState("");
  const [sortHighToLow, setSortHighToLow] = useState(true);
  const reportRef = useRef(null);

  // 🧮 Calculate Risk Score
  const calculateRisk = (p) => {
    let score = 0;
    if (p.Age > 60) score += 3;
    if (p.Condition.toLowerCase().includes("heart")) score += 3;
    if (p.Condition.toLowerCase().includes("diabetes")) score += 2;
    if (p.Condition.toLowerCase().includes("lung")) score += 2;
    return Math.min(score, 10);
  };

  const getBadgeColor = (score) => {
    if (score >= 7) return "bg-danger";
    if (score >= 4) return "bg-warning text-dark";
    return "bg-success";
  };

  const getRiskLabel = (score) => {
    if (score >= 7) return "High";
    if (score >= 4) return "Medium";
    return "Low";
  };

  // 🔁 Add mock new patient every 10s
  useEffect(() => {
    const interval = setInterval(() => {
      const newPatient = {
        Name: `Patient ${Math.floor(Math.random() * 1000)}`,
        Age: Math.floor(Math.random() * 70) + 20,
        Gender: Math.random() > 0.5 ? "Male" : "Female",
        Condition:
          Math.random() > 0.5
            ? "Heart Disease"
            : Math.random() > 0.5
            ? "Diabetes"
            : "Lung Issue",
      };
      setPatients((prev) => [newPatient, ...prev.slice(0, 49)]);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // 🔍 Filter + Sort
  const filteredPatients = patients
    .filter(
      (p) =>
        p.Name.toLowerCase().includes(search.toLowerCase()) ||
        p.Condition.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const scoreA = calculateRisk(a);
      const scoreB = calculateRisk(b);
      return sortHighToLow ? scoreB - scoreA : scoreA - scoreB;
    });

  // 📊 Chart Data
  const chartData = [
    {
      name: "High Risk",
      count: filteredPatients.filter((p) => calculateRisk(p) >= 7).length,
    },
    {
      name: "Medium Risk",
      count: filteredPatients.filter(
        (p) => calculateRisk(p) >= 4 && calculateRisk(p) < 7
      ).length,
    },
    {
      name: "Low Risk",
      count: filteredPatients.filter((p) => calculateRisk(p) < 4).length,
    },
  ];

  // 🧍 Gender Chart
  const genderData = [
    {
      name: "Male",
      value: filteredPatients.filter((p) => p.Gender === "Male").length,
    },
    {
      name: "Female",
      value: filteredPatients.filter((p) => p.Gender === "Female").length,
    },
  ];
  const COLORS = ["#0d6efd", "#e83e8c"];

  // 📥 PDF Download (Logo + Charts + Table)
  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // Add header
    const logo = "https://cdn-icons-png.flaticon.com/512/3774/3774299.png";
    pdf.addImage(logo, "PNG", 10, 8, 15, 15);
    pdf.setFontSize(16);
    pdf.text("CityCare Hospital", 30, 15);
    pdf.setFontSize(11);
    pdf.text("Patient Risk & Gender Distribution Report", 30, 21);
    pdf.setDrawColor(180);
    pdf.line(10, 25, pdfWidth - 10, 25);

    pdf.addImage(imgData, "PNG", 10, 30, pdfWidth - 20, pdfHeight);
    pdf.setFontSize(9);
    pdf.text(
      `Generated on: ${new Date().toLocaleString()}`,
      10,
      pdf.internal.pageSize.getHeight() - 10
    );

    pdf.save("Patient_Risk_Report.pdf");
  };

  return (
    <div className="mb-4 p-3 bg-white rounded shadow-sm" ref={reportRef}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>🏥 Patient Risk Dashboard (Real-time)</h5>
        <button className="btn btn-sm btn-danger" onClick={handleDownloadPDF}>
          📄 Download PDF
        </button>
      </div>

      {/* Controls */}
      <div className="d-flex mb-3 gap-2 flex-wrap">
        <input
          type="text"
          className="form-control w-auto"
          placeholder="Search by name or condition..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="btn btn-outline-primary"
          onClick={() => setSortHighToLow(!sortHighToLow)}
        >
          Sort by Risk {sortHighToLow ? "⬇️" : "⬆️"}
        </button>
      </div>

      {/* Charts Section */}
      <div className="row">
        <div className="col-md-6 mb-3">
          <div className="card shadow-sm p-3">
            <h6 className="text-center mb-2">Risk Distribution</h6>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#0d6efd" barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-md-6 mb-3">
          <div className="card shadow-sm p-3">
            <h6 className="text-center mb-2">Gender Distribution</h6>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {genderData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Name</th>
              <th>Gender</th>
              <th>Condition</th>
              <th>Age</th>
              <th>Risk Score</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map((p, i) => {
              const score = calculateRisk(p);
              return (
                <tr key={i}>
                  <td>{p.Name}</td>
                  <td>{p.Gender}</td>
                  <td>{p.Condition}</td>
                  <td>{p.Age}</td>
                  <td>
                    <span className={`badge ${getBadgeColor(score)}`}>
                      {score}/10
                    </span>
                  </td>
                  <td>{getRiskLabel(score)}</td>
                </tr>
              );
            })}
            {filteredPatients.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  No patients found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
