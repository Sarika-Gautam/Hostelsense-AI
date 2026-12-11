
import {
  Users,
  Building2,
  Camera,
  ClipboardList
} from "lucide-react";

import StatCard from "../components/StatCard";

function Dashboard() {
  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <h1>Good Morning, Admin 👋</h1>
          <p>Here's what's happening in your hostel today.</p>
        </div>

        <button>+ Add Student</button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value="1,248"
          change="+8.2% this month"
          icon={Users}
        />

        <StatCard
          title="Occupied Rooms"
          value="586"
          change="Of 620 rooms"
          icon={Building2}
        />

        <StatCard
          title="Today's Presence"
          value="92.6%"
          change="+2.4% today"
          icon={Camera}
        />

        <StatCard
          title="Open Complaints"
          value="24"
          change="Needs attention"
          icon={ClipboardList}
        />
      </div>

      <div className="content-grid">
        <div className="content-card">
          <h3>Hostel Overview</h3>
          <p className="muted">Current hostel activity</p>

          <div className="overview-row">
            <span>Student Presence</span>
            <strong>92.6%</strong>
          </div>

          <div className="progress">
            <div style={{ width: "92.6%" }} />
          </div>

          <div className="overview-row">
            <span>Room Occupancy</span>
            <strong>94.5%</strong>
          </div>

          <div className="progress">
            <div style={{ width: "94.5%" }} />
          </div>
        </div>

        <div className="content-card">
          <h3>Recent Activity</h3>
          <p className="activity">Aarav submitted a presence photo</p>
          <p className="activity">Priya raised a plumbing complaint</p>
          <p className="activity">Neha's complaint was resolved</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
