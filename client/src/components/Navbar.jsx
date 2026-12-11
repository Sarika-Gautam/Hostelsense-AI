
import { Bell, Search, ChevronDown } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <div>
        <p>Workspace / Overview</p>
        <h3>Admin Dashboard</h3>
      </div>

      <div className="nav-right">
        <div className="search">
          <Search size={17} />
          <input placeholder="Search..." />
        </div>

        <Bell size={20} />

        <div className="admin">
          <div className="avatar">AD</div>
          <span>Admin</span>
          <ChevronDown size={15} />
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
