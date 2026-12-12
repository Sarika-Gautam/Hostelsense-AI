
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  AlertCircle,
  Clock,
  CheckCircle,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/complaints";
const AI_URL = "http://localhost:5000/api/ai/analyze-complaint";

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    student: "",
    room: "",
    category: "Electricity",
    priority: "Medium",
    description: "",
  });

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [apiError, setApiError] = useState("");

  // Fetch complaints from MongoDB
  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch complaints");
      }

      setComplaints(data.complaints);
      setApiError("");
    } catch (error) {
      console.error("Fetch complaints error:", error);
      setApiError(error.message || "Unable to fetch complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Analyze complaint using Groq AI
  const analyzeComplaint = async () => {
    if (!form.description.trim()) {
      setAiError("Please describe your complaint first.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setAiResult(null);

      const response = await fetch(AI_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: form.description,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "AI analysis failed");
      }

      setAiResult(data);

      // Fill category and priority using AI suggestions
      setForm((prev) => ({
        ...prev,
        category: data.category,
        priority: data.priority,
      }));
    } catch (error) {
      console.error("AI Analysis Error:", error);
      setAiError(error.message || "Unable to connect to AI server.");
    } finally {
      setAiLoading(false);
    }
  };

  // Add complaint to MongoDB
  const addComplaint = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setApiError("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          suggestedSolution: aiResult?.suggestedSolution || "",
          wardenResponse: aiResult?.wardenResponse || "",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save complaint");
      }

      setComplaints((prev) => [
        data.complaint,
        ...prev,
      ]);

      setForm({
        student: "",
        room: "",
        category: "Electricity",
        priority: "Medium",
        description: "",
      });

      setAiResult(null);
      setAiError("");
      setShowForm(false);
      setApiError("");
    } catch (error) {
      console.error("Add complaint error:", error);
      setApiError(error.message || "Unable to save complaint");
    } finally {
      setSaving(false);
    }
  };

  // Update complaint status in MongoDB
  const updateStatus = async (id, status) => {
    try {
      setApiError("");

      const response = await fetch(
        `${API_URL}/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update status");
      }

      setComplaints((prev) =>
        prev.map((complaint) =>
          complaint._id === id
            ? data.complaint
            : complaint
        )
      );
    } catch (error) {
      console.error("Update status error:", error);
      setApiError(error.message || "Unable to update status");

      // Reload saved data if update fails
      fetchComplaints();
    }
  };

  // Search complaints
  const filtered = complaints.filter((complaint) =>
    `${complaint.student} ${complaint.room} ${complaint.category} ${complaint.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Statistics
  const pending = complaints.filter(
    (complaint) => complaint.status === "Pending"
  ).length;

  const progress = complaints.filter(
    (complaint) => complaint.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  return (
    <div className="page-content">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Complaints Management</h1>
          <p>Track and manage hostel complaints.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setShowForm(!showForm);
            setAiResult(null);
            setAiError("");
            setApiError("");
          }}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Close Form" : "Add Complaint"}
        </button>
      </div>

      {/* API Error */}
      {apiError && (
        <p className="ai-error">
          {apiError}
        </p>
      )}

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <AlertCircle />
          <h2>{complaints.length}</h2>
          <p>Total Complaints</p>
        </div>

        <div className="stat-card">
          <Clock />
          <h2>{pending}</h2>
          <p>Pending</p>
        </div>

        <div className="stat-card">
          <Clock />
          <h2>{progress}</h2>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <CheckCircle />
          <h2>{resolved}</h2>
          <p>Resolved</p>
        </div>
      </div>

      {/* New Complaint Form */}
      {showForm && (
        <form
          className="complaint-form"
          onSubmit={addComplaint}
        >
          <h2>New Complaint</h2>

          <input
            placeholder="Student name"
            required
            value={form.student}
            onChange={(e) =>
              setForm({
                ...form,
                student: e.target.value,
              })
            }
          />

          <input
            placeholder="Room (e.g. A-101)"
            required
            value={form.room}
            onChange={(e) =>
              setForm({
                ...form,
                room: e.target.value.toUpperCase(),
              })
            }
          />

          <textarea
            placeholder="Describe your complaint..."
            required
            value={form.description}
            onChange={(e) => {
              setForm({
                ...form,
                description: e.target.value,
              });

              setAiResult(null);
              setAiError("");
            }}
          />

          {/* AI Analyze Button */}
          <button
            type="button"
            className="primary-btn"
            onClick={analyzeComplaint}
            disabled={
              aiLoading || !form.description.trim()
            }
          >
            {aiLoading ? (
              <>
                <Loader2
                  size={17}
                  className="spin-icon"
                />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Analyze with AI
              </>
            )}
          </button>

          {aiError && (
            <p className="ai-error">
              {aiError}
            </p>
          )}

          {/* AI Result */}
          {aiResult && (
            <div className="ai-result">
              <h3>
                <Sparkles size={18} />
                AI Complaint Analysis
              </h3>

              <div className="ai-result-grid">
                <div>
                  <span>Category</span>
                  <strong>{aiResult.category}</strong>
                </div>

                <div>
                  <span>Priority</span>
                  <strong>{aiResult.priority}</strong>
                </div>
              </div>

              <div className="ai-suggestion">
                <strong>Suggested Solution</strong>
                <p>{aiResult.suggestedSolution}</p>
              </div>

              <div className="ai-suggestion">
                <strong>Suggested Warden Response</strong>
                <p>{aiResult.wardenResponse}</p>
              </div>
            </div>
          )}

          {/* Manual Category */}
          <label>Complaint Category</label>

          <select
            value={form.category}
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value,
              })
            }
          >
            {[
              "Electricity",
              "Water",
              "Cleaning",
              "Maintenance",
              "Other",
            ].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {/* Manual Priority */}
          <label>Priority</label>

          <select
            value={form.priority}
            onChange={(e) =>
              setForm({
                ...form,
                priority: e.target.value,
              })
            }
          >
            {["Low", "Medium", "High", "Urgent"].map(
              (priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              )
            )}
          </select>

          <button
            className="primary-btn"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Submit Complaint"}
          </button>
        </form>
      )}

      {/* Complaints Table */}
      <div className="complaint-toolbar">
        <h2>All Complaints</h2>

        <div className="search-box">
          <Search size={17} />

          <input
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Room</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">
                  Loading complaints...
                </td>
              </tr>
            ) : (
              <>
                {filtered.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>
                      <strong>{complaint.student}</strong>
                      <br />
                      {complaint.description}
                    </td>

                    <td>{complaint.room}</td>

                    <td>{complaint.category}</td>

                    <td>
                      <span
                        className={`priority ${complaint.priority.toLowerCase()}`}
                      >
                        {complaint.priority}
                      </span>
                    </td>

                    <td>{complaint.status}</td>

                    <td>
                      <select
                        value={complaint.status}
                        onChange={(e) =>
                          updateStatus(
                            complaint._id,
                            e.target.value
                          )
                        }
                      >
                        {[
                          "Pending",
                          "In Progress",
                          "Resolved",
                        ].map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      No complaints found.
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
