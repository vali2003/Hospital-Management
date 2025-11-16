// import { createContext, useState } from "react";
// import doctorsData from "../data/doctorsData";
// import patientsData from "../data/patientsData";
// import appointmentsData from "../data/appointmentsData";
// import billingData from "../data/billingData";

// export const DataContext = createContext();

// export function DataProvider({ children }) {
//   const [doctors, setDoctors] = useState(doctorsData);
//   const [patients, setPatients] = useState(patientsData);
//   const [appointments, setAppointments] = useState(appointmentsData);
//   const [billing, setBilling] = useState(billingData);
//   const [notifications, setNotifications] = useState([
//     { id: 1, message: "New patient registered: Ravi Kumar" },
//     { id: 2, message: "Appointment completed: Anjali Mehta" },
//     { id: 3, message: "Billing updated: Rahul Sharma" }
//   ]);

//   return (
//     <DataContext.Provider
//       value={{
//         doctors, setDoctors,
//         patients, setPatients,
//         appointments, setAppointments,
//         billing, setBilling,
//         notifications, setNotifications
//       }}
//     >
//       {children}
//     </DataContext.Provider>
//   );
// }
import { createContext, useState } from "react";
import doctorsData from "../data/doctorsData";
import patientsData from "../data/patientsData";
import appointmentsData from "../data/appointmentsData";
import billingData from "../data/billingData";
import patientRiskData from "../data/patientRiskData"; // ✅ new data file for risk tracking

export const DataContext = createContext();

export function DataProvider({ children }) {
  const [doctors, setDoctors] = useState(doctorsData);
  const [patients, setPatients] = useState(patientsData);
  const [appointments, setAppointments] = useState(appointmentsData);
  const [billing, setBilling] = useState(billingData);
  const [patientRisk, setPatientRisk] = useState(patientRiskData); // ✅ added
  const [notifications, setNotifications] = useState([
    { id: 1, message: "New patient registered: Ravi Kumar" },
    { id: 2, message: "Appointment completed: Anjali Mehta" },
    { id: 3, message: "Billing updated: Rahul Sharma" },
    { id: 4, message: "Patient risk assessment updated" } // ✅ optional
  ]);

  // Add reusable notification helper
  const addNotification = (msg) => {
    const newNote = { id: Date.now(), message: msg };
    setNotifications((prev) => [newNote, ...prev]);
  };

  return (
    <DataContext.Provider
      value={{
        doctors, setDoctors,
        patients, setPatients,
        appointments, setAppointments,
        billing, setBilling,
        patientRisk, setPatientRisk, // ✅ added
        notifications, setNotifications,
        addNotification
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
