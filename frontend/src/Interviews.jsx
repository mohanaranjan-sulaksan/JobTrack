
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const emptyForm = {
  application_id: "",
  interview_date: "",
  interview_round: "First Round",
  interview_type: "Online",
  interview_link: "",
  notes: "",
};

export default function Interviews({ onBack }) {
  const token = localStorage.getItem("jobtrack_token");

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [interviewResponse, applicationResponse] = await Promise.all([
        axios.get(`${API}/interviews`, { headers }),
        axios.get(`${API}/applications`, { headers }),
      ]);

      setInterviews(interviewResponse.data);
      setApplications(applicationResponse.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("jobtrack_token");
        localStorage.removeItem("jobtrack_user");
        window.location.reload();
        return;
      }

      setError("Could not load interview information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.reload();
      return;
    }

    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (interview) => {
    setEditingId(interview.id);

    setForm({
      application_id: interview.application_id,
      interview_date: interview.interview_date
        ? new Date(interview.interview_date).toISOString().slice(0, 16)
        : "",
      interview_round: interview.interview_round || "First Round",
      interview_type: interview.interview_type || "Online",
      interview_link: interview.interview_link || "",
      notes: interview.notes || "",
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        application_id: Number(form.application_id),
      };

      if (editingId) {
        await axios.put(`${API}/interviews/${editingId}`, payload, {
          headers,
        });
        alert("Interview updated successfully!");
      } else {
        await axios.post(`${API}/interviews`, payload, { headers });
        alert("Interview scheduled successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong.");
    }
  };

  const deleteInterview = async (id) => {
    if (!window.confirm("Are you sure you want to delete this interview?")) {
      return;
    }

    try {
      await axios.delete(`${API}/interviews/${id}`, { headers });
      setInterviews((previous) =>
        previous.filter((interview) => interview.id !== id)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete interview.");
    }
  };

  const updateStatus = async (interview, status) => {
    try {
      await axios.put(
        `${API}/interviews/${interview.id}`,
        { status },
        { headers }
      );

      setInterviews((previous) =>
        previous.map((item) =>
          item.id === interview.id ? { ...item, status } : item
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Could not update status.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    }
    if (status === "Cancelled") {
      return "bg-red-50 text-red-700 ring-red-200";
    }
    return "bg-blue-50 text-blue-700 ring-blue-200";
  };

  const filteredInterviews = interviews.filter((interview) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (interview.company_name || "").toLowerCase().includes(searchText) ||
      (interview.position || "").toLowerCase().includes(searchText) ||
      (interview.interview_round || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || (interview.status || "Scheduled") === filter;

    return matchesSearch && matchesFilter;
  });

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-200">
              J
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                JobTrack
              </h1>
              <p className="text-xs text-slate-500">Interview Management</p>
            </div>
          </div>

          <button
            onClick={onBack}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              YOUR CAREER JOURNEY
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Interview Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Keep track of your interviews and stay prepared for every opportunity.
            </p>
          </div>

          <button
            onClick={openAddForm}
            disabled={applications.length === 0}
            className="rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Schedule Interview
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={loadData}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {applications.length === 0 && !loading && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            You need to add a job application before scheduling an interview.
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Total Interviews</p>
              <span className="rounded-xl bg-indigo-50 p-2 text-xl">📋</span>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {interviews.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">All interview records</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Scheduled</p>
              <span className="rounded-xl bg-blue-50 p-2 text-xl">📅</span>
            </div>
            <p className="mt-4 text-3xl font-bold text-blue-600">
              {interviews.filter((i) => (i.status || "Scheduled") === "Scheduled").length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Upcoming or pending</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Completed</p>
              <span className="rounded-xl bg-emerald-50 p-2 text-xl">✓</span>
            </div>
            <p className="mt-4 text-3xl font-bold text-emerald-600">
              {interviews.filter((i) => i.status === "Completed").length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Successfully completed</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Cancelled</p>
              <span className="rounded-xl bg-red-50 p-2 text-xl">✕</span>
            </div>
            <p className="mt-4 text-3xl font-bold text-red-600">
              {interviews.filter((i) => i.status === "Cancelled").length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Cancelled interviews</p>
          </div>
        </div>

        {showForm && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Interview" : "Schedule New Interview"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the details of your interview below.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-5 p-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Job Application *
                </label>
                <select
                  name="application_id"
                  value={form.application_id}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingId)}
                  className={inputClass}
                >
                  <option value="">Select an application</option>
                  {applications.map((application) => (
                    <option key={application.id} value={application.id}>
                      {application.company_name} - {application.position}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Date & Time *
                </label>
                <input
                  type="datetime-local"
                  name="interview_date"
                  value={form.interview_date}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Round
                </label>
                <select
                  name="interview_round"
                  value={form.interview_round}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>First Round</option>
                  <option>Technical Interview</option>
                  <option>HR Interview</option>
                  <option>Final Interview</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Type
                </label>
                <select
                  name="interview_type"
                  value={form.interview_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Online</option>
                  <option>On-site</option>
                  <option>Phone</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Meeting Link / Location
                </label>
                <input
                  type="text"
                  name="interview_link"
                  value={form.interview_link}
                  onChange={handleChange}
                  placeholder="https://meet.google.com/... or office address"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Notes
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Add preparation notes or important details..."
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  {editingId ? "Save Changes" : "Schedule Interview"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Your Interview Schedule
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View and manage all your interview activities.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company or position..."
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option>All</option>
                <option>Scheduled</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="text-sm text-slate-500">Loading interviews...</p>
            </div>
          ) : filteredInterviews.length === 0 ? (
            <div className="p-14 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                📅
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {interviews.length === 0
                  ? "No interviews scheduled yet"
                  : "No matching interviews"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {interviews.length === 0
                  ? "Schedule your first interview to keep track of your career opportunities."
                  : "Try changing your search or status filter."}
              </p>
              {interviews.length === 0 && applications.length > 0 && (
                <button
                  onClick={openAddForm}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  + Schedule Your First Interview
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Company & Position</th>
                    <th className="px-6 py-4 font-semibold">Date & Time</th>
                    <th className="px-6 py-4 font-semibold">Round</th>
                    <th className="px-6 py-4 font-semibold">Type</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredInterviews.map((interview) => (
                    <tr
                      key={interview.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-900">
                          {interview.company_name || "Company"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {interview.position || "Position"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <p className="font-medium text-slate-800">
                          {formatDate(interview.interview_date)}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        {interview.interview_round || "Not specified"}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {interview.interview_type || "Online"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <select
                          value={interview.status || "Scheduled"}
                          onChange={(e) =>
                            updateStatus(interview, e.target.value)
                          }
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset outline-none ${getStatusStyle(interview.status || "Scheduled")}`}
                        >
                          <option>Scheduled</option>
                          <option>Completed</option>
                          <option>Cancelled</option>
                        </select>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => openEditForm(interview)}
                            className="font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteInterview(interview.id)}
                            className="font-semibold text-red-500 hover:text-red-700"
                          >
                            Delete
                          </button>

                          {interview.interview_link && (
                            <a
                              href={interview.interview_link.match(/^https?:\/\//)
                                ? interview.interview_link
                                : `https://${interview.interview_link}`}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-emerald-600 hover:text-emerald-800"
                            >
                              Link
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filteredInterviews.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          JobTrack · Stay organized. Stay prepared. Get hired.
        </p>
      </main>
    </div>
  );
}
