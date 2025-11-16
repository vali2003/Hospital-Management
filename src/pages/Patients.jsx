import { useState, useContext } from "react";
import { DataContext } from "../context/DataContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // ✅ correct import
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

export default function Patients() {
  const { patients, setPatients } = useContext(DataContext);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [modalPatient, setModalPatient] = useState(null);
  const [newPatient, setNewPatient] = useState({ Name:"", Age:"", Gender:"", Condition:"" });

  const getBadgeColor = condition => {
    switch(condition.toLowerCase()){
      case "critical": return "bg-danger";
      case "stable": return "bg-success";
      case "under observation": return "bg-warning text-dark";
      default: return "bg-secondary";
    }
  };

  const getRiskScore = p => {
    let score = 0;
    if(p.Age > 60) score += 3;
    if(p.Condition.toLowerCase().includes("heart")) score += 3;
    if(p.Condition.toLowerCase().includes("diabetes")) score += 2;
    return Math.min(score, 10);
  };

  const filteredPatients = patients.filter(
    p => (p.Name.toLowerCase().includes(search.toLowerCase()) ||
          p.Age.toString().includes(search) ||
          p.Gender.toLowerCase().includes(search.toLowerCase()) ||
          p.Condition.toLowerCase().includes(search.toLowerCase())) &&
          (conditionFilter ? p.Condition === conditionFilter : true)
  );

  const sortedPatients = [...filteredPatients].sort((a,b)=>{
    if(!sortKey) return 0;
    return a[sortKey] > b[sortKey] ? 1 : -1;
  });

  // Charts analytics
  const counts = {
    Critical: patients.filter(p=>p.Condition.toLowerCase()==="critical").length,
    Stable: patients.filter(p=>p.Condition.toLowerCase()==="stable").length,
    Observation: patients.filter(p=>p.Condition.toLowerCase()==="under observation").length
  };
  const chartData = [
    { name: "Critical", value: counts.Critical },
    { name: "Stable", value: counts.Stable },
    { name: "Observation", value: counts.Observation }
  ];
  const COLORS = ["#dc3545", "#28a745", "#ffc107"];
  const ageRiskData = patients.map(p=>({ Name: p.Name, Age: p.Age, Risk: getRiskScore(p) }));

  // Inline edit
  const handleChange = (index, field, value) => {
    const updated = [...patients];
    if(field==="Age") value = Number(value);
    updated[index][field] = value;
    setPatients(updated);
  };

  const toggleSelect = (patient) => {
    setSelectedPatients(prev => prev.includes(patient) ? prev.filter(p=>p!==patient) : [...prev, patient]);
  };

  const bulkDelete = () => {
    if(selectedPatients.length === 0) return;
    setPatients(patients.filter(p=>!selectedPatients.includes(p)));
    setSelectedPatients([]);
  };

  const bulkUpdateCondition = (newCondition) => {
    if(selectedPatients.length === 0) return;
    setPatients(patients.map(p => selectedPatients.includes(p) ? {...p, Condition: newCondition} : p));
    setSelectedPatients([]);
  };

  // ✅ PDF Export (works now)
  const exportPDF = () => {
    const pdf = new jsPDF();
    pdf.text("Patients Report", 14, 20);
    const tableColumn = ["Name", "Age", "Gender", "Condition", "Risk"];
    const tableRows = [];
    const exportData = selectedPatients.length > 0 ? selectedPatients : sortedPatients;

    if(exportData.length === 0){
      alert("No patients to export!");
      return;
    }

    exportData.forEach(p => tableRows.push([p.Name, p.Age, p.Gender, p.Condition, getRiskScore(p)]));
    
    autoTable(pdf, { head: [tableColumn], body: tableRows, startY: 30 }); // ✅ fixed
    pdf.save("patients_report.pdf");
  };

  const exportPatientPDF = (p) => {
    const pdf = new jsPDF();
    pdf.text(`Patient Report - ${p.Name}`, 14, 20);
    autoTable(pdf, {
      head: [["Field", "Value"]],
      body: [
        ["Name", p.Name],
        ["Age", p.Age],
        ["Gender", p.Gender],
        ["Condition", p.Condition],
        ["Risk Score", getRiskScore(p) + "/10"],
      ],
      startY: 30,
    });
    pdf.save(`${p.Name}_report.pdf`);
  };

  // Add new patient
  const addNewPatient = () => {
    if(!newPatient.Name || !newPatient.Age || !newPatient.Gender || !newPatient.Condition){
      alert("Please fill all fields");
      return;
    }
    setPatients([...patients, {...newPatient, Age: Number(newPatient.Age)}]);
    setNewPatient({ Name:"", Age:"", Gender:"", Condition:"" });
  };

  const resetFilters = () => {
    setSearch("");
    setSortKey("");
    setConditionFilter("");
  };

  return (
    <div>
      <h2 className="mb-4">Patients</h2>

      {/* Charts */}
      <div className="mb-4 p-3 bg-white rounded shadow-sm">
        <h5>Patient Condition Overview</h5>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={80} label>
              {chartData.map((entry, index) => (<Cell key={index} fill={COLORS[index % COLORS.length]} />))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36}/>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-4 p-3 bg-white rounded shadow-sm">
        <h5>Age & Risk Score Distribution</h5>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={ageRiskData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="Name" hide />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Age" fill="#8884d8" />
            <Bar dataKey="Risk" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filters */}
      <div className="mb-3 d-flex gap-2">
        <input className="form-control" placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="form-select w-auto" value={conditionFilter} onChange={e=>setConditionFilter(e.target.value)}>
          <option value="">All Conditions</option>
          <option value="Critical">Critical</option>
          <option value="Stable">Stable</option>
          <option value="Under Observation">Under Observation</option>
        </select>
        <select className="form-select w-auto" value={sortKey} onChange={e=>setSortKey(e.target.value)}>
          <option value="">Sort by</option>
          <option value="Name">Name</option>
          <option value="Age">Age</option>
          <option value="Condition">Condition</option>
          <option value="Risk">Risk</option>
        </select>
        <button className="btn btn-secondary" onClick={resetFilters}>Reset Filters</button>
      </div>

      {/* Add new patient */}
      <div className="mb-3 d-flex gap-2">
        <input className="form-control" placeholder="Name" value={newPatient.Name} onChange={e=>setNewPatient({...newPatient, Name:e.target.value})} />
        <input className="form-control" placeholder="Age" type="number" value={newPatient.Age} onChange={e=>setNewPatient({...newPatient, Age:e.target.value})} />
        <input className="form-control" placeholder="Gender" value={newPatient.Gender} onChange={e=>setNewPatient({...newPatient, Gender:e.target.value})} />
        <input className="form-control" placeholder="Condition" value={newPatient.Condition} onChange={e=>setNewPatient({...newPatient, Condition:e.target.value})} />
        <button className="btn btn-primary" onClick={addNewPatient}>Add Patient</button>
      </div>

      {/* Bulk Actions */}
      <div className="mb-3 d-flex gap-2">
        <button className="btn btn-danger" onClick={bulkDelete} disabled={selectedPatients.length===0}>Delete Selected</button>
        <button className="btn btn-warning" onClick={()=>bulkUpdateCondition("Critical")} disabled={selectedPatients.length===0}>Mark Critical</button>
        <button className="btn btn-success" onClick={()=>bulkUpdateCondition("Stable")} disabled={selectedPatients.length===0}>Mark Stable</button>
        <button className="btn btn-secondary" onClick={()=>bulkUpdateCondition("Under Observation")} disabled={selectedPatients.length===0}>Mark Observation</button>
        <button className="btn btn-primary" onClick={exportPDF}>Export PDF</button>
      </div>

      {/* Patients Table */}
      <table className="table table-hover shadow-sm">
        <thead className="table-light">
          <tr>
            <th><input type="checkbox" checked={selectedPatients.length===patients.length} onChange={e=>e.target.checked ? setSelectedPatients([...patients]) : setSelectedPatients([])} /></th>
            <th>Name</th><th>Age</th><th>Gender</th><th>Condition</th><th>Risk</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedPatients.map((p,i)=>(<tr key={i} className={getRiskScore(p) > 6 ? "table-danger" : ""}>
            <td><input type="checkbox" checked={selectedPatients.includes(p)} onChange={()=>toggleSelect(p)} /></td>
            <td>{p.Name}</td>
            <td><input type="number" className="form-control form-control-sm" value={p.Age} onChange={e=>handleChange(patients.indexOf(p),"Age",e.target.value)} /></td>
            <td>{p.Gender}</td>
            <td><input className="form-control form-control-sm" value={p.Condition} onChange={e=>handleChange(patients.indexOf(p),"Condition",e.target.value)} /></td>
            <td><span className={`badge ${getBadgeColor(getRiskScore(p)>6?"critical":getRiskScore(p)>3?"under observation":"stable")}`}>{getRiskScore(p)}/10</span></td>
            <td>
              <button className="btn btn-sm btn-primary me-1" onClick={()=>setModalPatient(p)}>Edit</button>
              <button className="btn btn-sm btn-danger me-1" onClick={()=>setPatients(patients.filter(x=>x!==p))}>Delete</button>
              <button className="btn btn-sm btn-info" onClick={()=>exportPatientPDF(p)}>PDF</button>
            </td>
          </tr>))}
        </tbody>
      </table>

      {/* Modal for editing */}
      {modalPatient && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5>Edit Patient</h5>
                <button type="button" className="btn-close" onClick={()=>setModalPatient(null)}></button>
              </div>
              <div className="modal-body">
                <input className="form-control mb-2" value={modalPatient.Name} onChange={e=>setModalPatient({...modalPatient, Name:e.target.value})} />
                <input type="number" className="form-control mb-2" value={modalPatient.Age} onChange={e=>setModalPatient({...modalPatient, Age:Number(e.target.value)})} />
                <input className="form-control mb-2" value={modalPatient.Condition} onChange={e=>setModalPatient({...modalPatient, Condition:e.target.value})} />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={()=>setModalPatient(null)}>Close</button>
                <button className="btn btn-primary" onClick={()=>{
                  setPatients(patients.map(p=>p.Name===modalPatient.Name?modalPatient:p));
                  setModalPatient(null);
                }}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
