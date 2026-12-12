
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import LeaveManagement from "./pages/LeaveManagement";
import HostelRooms from "./pages/HostelRooms";
import Complaints from "./pages/Complaints";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  return (
    <div className="app">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="main">
        <Navbar />

        {activePage === "Overview" && <Dashboard />}
        {activePage === "Students" && <Students />}
        {activePage === "Leave Management" && <LeaveManagement />}
        {activePage === "Hostel & Rooms" && <HostelRooms />}
        {activePage === "Complaints" && <Complaints />}
      </main>
    </div>
  );
}

export default App;

