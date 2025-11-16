import { useEffect, useState, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function PatientRiskDashboard() {
  const [patients, setPatients] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [riskTrend, setRiskTrend] = useState([]);
  const reportRef = useRef(null);

  const COLORS = ["#22c55e", "#eab308", "#ef4444"];

  const generatePatients = (count = 8) => {
    const conditions = ["Heart Disease", "Diabetes", "Lung Issue", "Obesity"];
    return Array.from({ length: count }).map((_, i) => {
      const age = Math.floor(Math.random() * 60) + 20;
      const condition =
        conditions[Math.floor(Math.random() * conditions.length)];
      const score = Math.min(
        10,
        Math.floor(
          (age / 10) +
            (condition.includes("Heart")
              ? 4
              : condition.includes("Diabetes")
              ? 3
              : 2)
        )
      );
      return {
        id: i + 1,
        name: `Patient #${1000 + i}`,
        age,
        gender: Math.random() > 0.5 ? "Male" : "Female",
        condition,
        riskScore: score,
      };
    });
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 15000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    const newPatients = generatePatients();
    setPatients(newPatients);
    setLastUpdated(new Date().toLocaleTimeString());

    const high = newPatients.filter((p) => p.riskScore >= 7).length;
    const medium = newPatients.filter(
      (p) => p.riskScore >= 4 && p.riskScore < 7
    ).length;
    const low = newPatients.filter((p) => p.riskScore < 4).length;
    setRiskTrend((prev) => [
      ...prev.slice(-6),
      { time: new Date().toLocaleTimeString(), High: high, Medium: medium, Low: low },
    ]);
  };

  const getRiskColor = (score) =>
    score >= 7 ? "bg-red-500" : score >= 4 ? "bg-yellow-400" : "bg-green-500";

  const getRiskLabel = (score) =>
    score >= 7 ? "High" : score >= 4 ? "Medium" : "Low";

  const getInsight = (score, cond) => {
    if (score >= 8) return `⚠️ ${cond} patient needs monitoring.`;
    if (score >= 5) return `🩺 ${cond} under moderate observation.`;
    return `✅ ${cond} stable and healthy.`;
  };

  const chartData = [
    { name: "High Risk", count: patients.filter((p) => p.riskScore >= 7).length },
    {
      name: "Medium Risk",
      count: patients.filter((p) => p.riskScore >= 4 && p.riskScore < 7).length,
    },
    { name: "Low Risk", count: patients.filter((p) => p.riskScore < 4).length },
  ];

  const genderData = [
    { name: "Male", value: patients.filter((p) => p.gender === "Male").length },
    { name: "Female", value: patients.filter((p) => p.gender === "Female").length },
  ];

  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const height = (imgProps.height * width) / imgProps.width;

    const logo = "https://cdn-icons-png.flaticon.com/512/3774/3774299.png";
    pdf.addImage(logo, "PNG", 10, 8, 15, 15);
    pdf.setFontSize(16);
    pdf.text("CityCare Medical Center", 30, 16);
    pdf.setFontSize(11);
    pdf.text("AI Risk & Analytics Dashboard Report", 30, 22);
    pdf.line(10, 26, width - 10, 26);

    pdf.addImage(imgData, "PNG", 10, 30, width - 20, height);
    pdf.setFontSize(9);
    pdf.text(
      `Generated on ${new Date().toLocaleString()}`,
      10,
      pdf.internal.pageSize.getHeight() - 10
    );
    pdf.save("Patient_Risk_Analytics_Report.pdf");
  };

  return (
    <div
      ref={reportRef}
      className="bg-white shadow-lg rounded-xl p-5 space-y-6 transition-all"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">🏥 Advanced Patient Risk Dashboard</h2>
        <button
          onClick={handleDownloadPDF}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          📄 Download PDF
        </button>
      </div>

      <p className="text-gray-500 text-sm">
        Last updated: <span className="font-semibold">{lastUpdated}</span>
      </p>

      {/* Chart Section */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Risk Bar Chart */}
        <div className="bg-gray-50 rounded-lg p-4 shadow-inner col-span-2">
          <h3 className="text-center font-medium mb-2">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gender Ratio Pie */}
        <div className="bg-gray-50 rounded-lg p-4 shadow-inner">
          <h3 className="text-center font-medium mb-2">Gender Ratio</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={genderData}
                dataKey="value"
                nameKey="name"
                outerRadius={80}
                label
              >
                {genderData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Trend Line */}
      <div className="bg-gray-50 rounded-lg p-4 shadow-inner">
        <h3 className="text-center font-medium mb-2">Risk Trend (Last 7 Updates)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={riskTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="High" stroke="#ef4444" />
            <Line type="monotone" dataKey="Medium" stroke="#eab308" />
            <Line type="monotone" dataKey="Low" stroke="#22c55e" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Patient Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {patients.map((p) => (
          <div
            key={p.id}
            className="p-4 border rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold">{p.name}</h4>
              <span
                className={`px-2 py-1 text-sm rounded ${getRiskColor(
                  p.riskScore
                )} text-white`}
              >
                {getRiskLabel(p.riskScore)}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              {p.age} yrs • {p.gender}
            </p>
            <p className="text-sm font-medium text-gray-700">{p.condition}</p>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={`${getRiskColor(
                  p.riskScore
                )} h-2 rounded-full transition-all`}
                style={{ width: `${(p.riskScore / 10) * 100}%` }}
              ></div>
            </div>

            {/* Insight */}
            <p className="text-xs mt-2 text-gray-500 italic">
              {getInsight(p.riskScore, p.condition)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
