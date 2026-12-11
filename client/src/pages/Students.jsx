
import { useState } from "react";
import { Search, Users, Building2, UserPlus } from "lucide-react";

const students = [
  { id: 1, name: "Aarav Sharma", roll: "HS001", block: "A", room: "101", course: "B.Tech IT" },
  { id: 2, name: "Priya Singh", roll: "HS002", block: "A", room: "101", course: "B.Tech CSE" },
  { id: 3, name: "Rahul Kumar", roll: "HS003", block: "B", room: "201", course: "B.Tech IT" },
  { id: 4, name: "Neha Verma", roll: "HS004", block: "C", room: "301", course: "B.Tech CSE" },
  { id: 5, name: "Rohan Gupta", roll: "HS005", block: "D", room: "401", course: "BCA" },
  { id: 6, name: "Anjali Patel", roll: "HS006", block: "E", room: "501", course: "B.Tech IT" },
  { id: 7, name: "Karan Singh", roll: "HS007", block: "F", room: "601", course: "BCA" }
];

function Students() {
  const [search, setSearch] = useState("");
  const [block, setBlock] = useState("All");

  const filtered = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) &&
    (block === "All" || student.block === block)
  );

  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <h1>Students Management</h1>
          <p>Manage hostel students and room allocations.</p>
        </div>
        <button><UserPlus size={16} /> Add Student</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><p>Total Capacity</p><Users /></div>
          <h2>180</h2>
          <span>6 blocks × 30 students</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Total Blocks</p><Building2 /></div>
          <h2>6</h2>
          <span>Blocks A to F</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Rooms</p><Building2 /></div>
          <h2>90</h2>
          <span>2 students per room</span>
        </div>
      </div>

      <div className="content-card leave-table">
        <h3>Student Directory</h3>
        <p className="muted">Search and filter student records.</p>

        <div className="student-filters">
          <div className="search">
            <Search size={17} />
            <input
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={block} onChange={(e) => setBlock(e.target.value)}>
            <option value="All">All Blocks</option>
            {["A", "B", "C", "D", "E", "F"].map(b =>
              <option key={b} value={b}>Block {b}</option>
            )}
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Roll Number</th>
              <th>Block</th>
              <th>Room</th>
              <th>Course</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(student => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.roll}</td>
                <td>Block {student.block}</td>
                <td>{student.room}</td>
                <td>{student.course}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="5">No students found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Students;
