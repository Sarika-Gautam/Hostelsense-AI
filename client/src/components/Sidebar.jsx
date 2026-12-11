
import {
  LayoutDashboard, Users, Building2, Camera,
  ClipboardList, Bot, Settings, CalendarDays
} from "lucide-react";

const menu = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Hostel & Rooms", icon: Building2 },
  { name: "Presence", icon: Camera },
  { name: "Complaints", icon: ClipboardList },
  { name: "AI Assistant", icon: Bot },
  { name: "Leave Management", icon: CalendarDays }
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Building2 size={25} />
        <h2>HostelSense <span>AI</span></h2>
      </div>

      <p className="menu-title">WORKSPACE</p>

      {menu.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.name}
            className={`menu-item ${activePage === item.name ? "active" : ""}`}
            onClick={() => onNavigate(item.name)}
          >
            <Icon size={19} />
            <span>{item.name}</span>
          </div>
        );
      })}

      <div className="sidebar-bottom">
        <Settings size={19} />
        <span>Settings</span>
      </div>
    </aside>
  );
}

export default Sidebar;

