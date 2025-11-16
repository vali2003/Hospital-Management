import { useContext, useState, useMemo } from "react";
import { DataContext } from "../context/DataContext";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function Doctors() {
  const { doctors, setDoctors } = useContext(DataContext);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [newDoctorModal, setNewDoctorModal] = useState(false);

  // Filter + Search
  const filtered = useMemo(() => doctors.filter(
    d =>
      (d.Name.toLowerCase().includes(search.toLowerCase()) ||
       d.Department.toLowerCase().includes(search.toLowerCase()) ||
       d.Specialization.toLowerCase().includes(search.toLowerCase())) &&
      (departmentFilter ? d.Department === departmentFilter : true)
  ), [doctors, search, departmentFilter]);

  // Sort
  const sorted = [...filtered].sort((a,b) => {
    if(!sortKey) return 0;
    return a[sortKey] > b[sortKey] ? 1 : -1;
  });

  // CRUD
  const addDoctor = doctor => setDoctors([...doctors, doctor]);
  const updateDoctor = updated => setDoctors(doctors.map(d => d.Name === updated.Name ? updated : d));
  const deleteDoctor = name => setDoctors(doctors.filter(d => d.Name !== name));

  // Chart Data (dynamic based on filtered)
  const deptCounts = {};
  const specCounts = {};
  const experienceRanges = { "0-4":0, "5-9":0, "10+":0 };

  filtered.forEach(d => {
    deptCounts[d.Department] = (deptCounts[d.Department] || 0) + 1;
    specCounts[d.Specialization] = (specCounts[d.Specialization] || 0) + 1;
    if(d.Experience < 5) experienceRanges["0-4"]++;
    else if(d.Experience < 10) experienceRanges["5-9"]++;
    else experienceRanges["10+"]++;
  });

  const maxDeptCount = Math.max(...Object.values(deptCounts), 0);

  const deptData = {
    labels: Object.keys(deptCounts),
    datasets: [{
      label: "Doctors per Department",
      data: Object.values(deptCounts),
      backgroundColor: Object.values(deptCounts).map(c => c === maxDeptCount ? "#FF6384" : "#36A2EB")
    }]
  };

  const expData = {
    labels: Object.keys(experienceRanges),
    datasets: [{
      label: "Experience Distribution",
      data: Object.values(experienceRanges),
      backgroundColor: ['#FFCE56','#36A2EB','#FF6384']
    }]
  };

  const specData = {
    labels: Object.keys(specCounts),
    datasets: [{
      label: "Specializations",
      data: Object.values(specCounts),
      backgroundColor: 'lightgreen'
    }]
  };

  return (
    <div>
      <h2>Doctors Dashboard</h2>

      {/* Filters & Add Button */}
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <input className="form-control w-auto" placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="form-select w-auto" value={sortKey} onChange={e=>setSortKey(e.target.value)}>
          <option value="">Sort by</option>
          <option value="Name">Name</option>
          <option value="Department">Department</option>
          <option value="Specialization">Specialization</option>
          <option value="Experience">Experience</option>
        </select>
        <select className="form-select w-auto" value={departmentFilter} onChange={e=>setDepartmentFilter(e.target.value)}>
          <option value="">All Departments</option>
          {[...new Set(doctors.map(d=>d.Department))].map((d,i)=><option key={i} value={d}>{d}</option>)}
        </select>
        <button className="btn btn-success" onClick={()=>setNewDoctorModal(true)}>Add Doctor</button>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3"><Bar data={deptData} options={{responsive:true, plugins:{legend:{display:false}}}}/></div>
        <div className="col-md-4 mb-3"><Pie data={expData} options={{responsive:true, plugins:{legend:{position:'bottom'}}}}/></div>
        <div className="col-md-4 mb-3"><Bar data={specData} options={{indexAxis:'y', responsive:true, plugins:{legend:{display:false}}}}/></div>
      </div>

      {/* Doctors Table */}
      <table className="table table-hover shadow-sm">
        <thead>
          <tr><th>Name</th><th>Department</th><th>Specialization</th><th>Experience</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {sorted.map((d,i)=>(
            <tr key={i}>
              <td>{d.Name}</td>
              <td>{d.Department}</td>
              <td>{d.Specialization}</td>
              <td>{d.Experience} yrs</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={()=>setSelectedDoctor(d)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={()=>deleteDoctor(d.Name)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modals: Edit & Add */}
      {selectedDoctor && <DoctorModal doctor={selectedDoctor} onClose={()=>setSelectedDoctor(null)} onSave={updateDoctor}/>}
      {newDoctorModal && <DoctorModal onClose={()=>setNewDoctorModal(false)} onSave={addDoctor}/>}
    </div>
  );
}

// Reusable Doctor Modal Component
function DoctorModal({ doctor, onClose, onSave }) {
  const [data, setData] = useState(doctor || { Name:"", Department:"", Specialization:"", Experience:0 });

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{doctor ? "Edit Doctor" : "Add Doctor"}</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body d-flex flex-column gap-2">
            <input className="form-control" placeholder="Name" value={data.Name} onChange={e=>setData({...data, Name:e.target.value})}/>
            <input className="form-control" placeholder="Department" value={data.Department} onChange={e=>setData({...data, Department:e.target.value})}/>
            <input className="form-control" placeholder="Specialization" value={data.Specialization} onChange={e=>setData({...data, Specialization:e.target.value})}/>
            <input type="number" className="form-control" placeholder="Experience" value={data.Experience} onChange={e=>setData({...data, Experience:parseInt(e.target.value) || 0})}/>
          </div>
          <div className="modal-footer">
            <button className="btn btn-primary" onClick={()=>{onSave(data); onClose();}}>{doctor?"Save":"Add"}</button>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
