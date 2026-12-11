
import { useMemo, useState } from "react";
import {
  Building2,
  DoorOpen,
  Users,
  BedDouble,
  Search,
  CheckCircle2,
  CircleDot,
  Plus,
} from "lucide-react";

const blocks = ["A", "B", "C", "D", "E", "F"];

function HostelRooms() {
  const [selectedBlock, setSelectedBlock] = useState("A");
  const [search, setSearch] = useState("");

  const rooms = useMemo(() => {
    return Array.from({ length: 15 }, (_, index) => {
      const number = 101 + index;
      const occupied = index < 10 ? 2 : index < 12 ? 1 : 0;

      return {
        id: `${selectedBlock}-${number}`,
        number,
        occupied,
        capacity: 2,
        students:
          occupied === 2
            ? [`Student ${index * 2 + 1}`, `Student ${index * 2 + 2}`]
            : occupied === 1
            ? [`Student ${index * 2 + 1}`]
            : [],
      };
    });
  }, [selectedBlock]);

  const filteredRooms = rooms.filter((room) =>
    room.id.toLowerCase().includes(search.toLowerCase())
  );

  const full = rooms.filter((room) => room.occupied === 2).length;
  const partial = rooms.filter((room) => room.occupied === 1).length;
  const vacant = rooms.filter((room) => room.occupied === 0).length;

  return (
    <div className="hostel-page">
      <div className="hostel-header">
        <div>
          <span className="eyebrow">HOSTEL MANAGEMENT</span>
          <h1>Hostel & Rooms</h1>
          <p>Manage six hostel blocks, room allocation and occupancy.</p>
        </div>
        <div className="hostel-live">
          <span className="live-dot"></span>
          Hostel overview
        </div>
      </div>

      <div className="hostel-stats">
        <div className="hostel-stat">
          <div className="hostel-stat-icon purple"><Building2 /></div>
          <div>
            <p>Total Blocks</p>
            <h2>06</h2>
            <span>Blocks A to F</span>
          </div>
        </div>

        <div className="hostel-stat">
          <div className="hostel-stat-icon blue"><DoorOpen /></div>
          <div>
            <p>Total Rooms</p>
            <h2>90</h2>
            <span>15 rooms per block</span>
          </div>
        </div>

        <div className="hostel-stat">
          <div className="hostel-stat-icon orange"><Users /></div>
          <div>
            <p>Student Capacity</p>
            <h2>180</h2>
            <span>2 students per room</span>
          </div>
        </div>
      </div>

      <section className="hostel-panel">
        <div className="panel-heading">
          <div>
            <h2>Hostel Blocks</h2>
            <p>Select a block to view its room allocation.</p>
          </div>
          <span className="block-count">6 BLOCKS</span>
        </div>

        <div className="hostel-block-list">
          {blocks.map((block) => (
            <button
              key={block}
              className={`hostel-block ${
                selectedBlock === block ? "active" : ""
              }`}
              onClick={() => setSelectedBlock(block)}
            >
              <Building2 size={18} />
              <span>Block {block}</span>
              {selectedBlock === block && <CheckCircle2 size={16} />}
            </button>
          ))}
        </div>

        <div className="room-section-heading">
          <div>
            <h2>Block {selectedBlock} — Rooms</h2>
            <p>15 rooms · Maximum 30 students</p>
          </div>

          <div className="room-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search room..."
            />
          </div>
        </div>

        <div className="room-summary">
          <div><span className="status-dot green"></span> Full <b>{full}</b></div>
          <div><span className="status-dot yellow"></span> Partially occupied <b>{partial}</b></div>
          <div><span className="status-dot grey"></span> Vacant <b>{vacant}</b></div>
        </div>

        <div className="hostel-room-grid">
          {filteredRooms.map((room) => {
            const status =
              room.occupied === 2
                ? "full"
                : room.occupied === 1
                ? "partial"
                : "vacant";

            return (
              <div className="hostel-room-card" key={room.id}>
                <div className="room-card-top">
                  <div className="room-icon"><BedDouble size={21} /></div>
                  <span className={`room-badge ${status}`}>
                    {status === "full"
                      ? "Full"
                      : status === "partial"
                      ? "Available: 1"
                      : "Vacant"}
                  </span>
                </div>

                <h3>Room {room.number}</h3>
                <p className="room-block-label">Block {selectedBlock}</p>

                <div className="room-occupancy">
                  <div className="occupancy-people">
                    <Users size={15} />
                    <span>{room.occupied} / 2 students</span>
                  </div>
                  <div className="occupancy-track">
                    <div
                      className={`occupancy-fill ${status}`}
                      style={{ width: `${(room.occupied / 2) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="room-card-footer">
                  <span>
                    {room.occupied === 0
                      ? "No students assigned"
                      : room.students.join(", ")}
                  </span>
                  <CircleDot size={15} />
                </div>
              </div>
            );
          })}
        </div>

        {filteredRooms.length === 0 && (
          <div className="room-empty">No rooms found.</div>
        )}
      </section>
    </div>
  );
}

export default HostelRooms;

