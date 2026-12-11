
import { useState } from "react";
import { CalendarDays, Clock, CheckCircle } from "lucide-react";

const initialLeaves = [
  { id: 1, name: "Aarav Sharma", block: "A", room: "A-101", reason: "Home Visit", from: "10 Dec", to: "12 Dec", status: "Approved" },
  { id: 2, name: "Priya Singh", block: "B", room: "B-204", reason: "Family Function", from: "10 Dec", to: "13 Dec", status: "Approved" },
  { id: 3, name: "Rahul Kumar", block: "C", room: "C-105", reason: "Personal", from: "11 Dec", to: "14 Dec", status: "Pending" }
];

function LeaveManagement() {
  const [leaves, setLeaves] = useState(initialLeaves);

  const updateStatus = (id, status) => {
    setLeaves((previous) =>
      previous.map((leave) =>
        leave.id === id ? { ...leave, status } : leave
      )
    );
  };

  const approved = leaves.filter(l => l.status === "Approved").length;
  const pending = leaves.filter(l => l.status === "Pending").length;
  const rejected = leaves.filter(l => l.status === "Rejected").length;

  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <h1>Leave Management</h1>
          <p>Manage student holidays and leave requests.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><p>Approved</p><CheckCircle /></div>
          <h2>{approved}</h2>
          <span>Approved requests</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Pending</p><Clock /></div>
          <h2>{pending}</h2>
          <span>Awaiting approval</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Rejected</p><CalendarDays /></div>
          <h2>{rejected}</h2>
          <span>Rejected requests</span>
        </div>
      </div>

      <div className="content-card leave-table">
        <h3>Student Leave Requests</h3>
        <p className="muted">Review and manage student leave applications.</p>

        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Block</th>
              <th>Room</th>
              <th>Reason</th>
              <th>From</th>
              <th>Return</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {leaves.map((leave) => (
              <tr key={leave.id}>
                <td>{leave.name}</td>
                <td>{leave.block}</td>
                <td>{leave.room}</td>
                <td>{leave.reason}</td>
                <td>{leave.from}</td>
                <td>{leave.to}</td>
                <td>
                  <span className={`leave-status ${leave.status.toLowerCase()}`}>
                    {leave.status}
                  </span>
                </td>
                <td>
                  {leave.status === "Pending" ? (
                    <div className="leave-actions">
                      <button onClick={() => updateStatus(leave.id, "Approved")}>
                        Approve
                      </button>
                      <button onClick={() => updateStatus(leave.id, "Rejected")}>
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="muted">No action</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LeaveManagement;
