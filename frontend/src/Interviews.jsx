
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

      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not update status.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600">JobTrack</h1>
            <p className="text-sm text-slate-500">Interview Management</p>
          </div>

          <button
            onClick={onBack}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-slate-100"
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">Interviews</h2>
            <p className="mt-1 text-slate-500">
              Manage your upcoming and completed interviews.
            </p>
          </div>

          <button
            onClick={openAddForm}
            disabled={applications.length === 0}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Schedule Interview
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Total Interviews</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {interviews.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Scheduled</p>
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {interviews.filter((i) => i.status === "Scheduled").length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {interviews.filter((i) => i.status === "Completed").length}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="mb-8 rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="mb-5 text-xl font-bold text-slate-800">
              {editingId ? "Edit Interview" : "Schedule New Interview"}
            </h3>

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Job Application *
                </label>
                <select
                  name="application_id"
                  value={form.application_id}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingId)}
                  className="form-input"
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
                <label className="mb-2 block text-sm font-medium">
                  Interview Date & Time *
                </label>
                <input
                  type="datetime-local"
                  name="interview_date"
                  value={form.interview_date}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Interview Round
                </label>
                <select
                  name="interview_round"
                  value={form.interview_round}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option>First Round</option>
                  <option>Technical Interview</option>
                  <option>HR Interview</option>
                  <option>Final Interview</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Interview Type
                </label>
                <select
                  name="interview_type"
                  value={form.interview_type}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option>Online</option>
                  <option>On-site</option>
                  <option>Phone</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Meeting Link / Location
                </label>
                <input
                  type="text"
                  name="interview_link"
                  value={form.interview_link}
                  onChange={handleChange}
                  placeholder="https://meet.google.com/... or office address"
                  className="form-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Interview Notes
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Add preparation notes or important details..."
                  className="form-input"
                />
              </div>

              <div className="flex gap-3 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
                >
                  {editingId ? "Save Changes" : "Schedule Interview"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="rounded-lg border px-5 py-2.5 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b px-6 py-5">
            <h3 className="text-lg font-bold text-slate-800">
              Your Interview Schedule
            </h3>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading interviews...
            </p>
          ) : interviews.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-lg font-semibold text-slate-700">
                No interviews scheduled yet
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Schedule an interview for one of your job applications.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Company & Position</th>
                    <th className="px-6 py-4">Date & Time</th>
                    <th className="px-6 py-4">Round</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {interviews.map((interview) => (
                    <tr key={interview.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {interview.company_name}
                        </p>
                        <p className="text-slate-500">{interview.position}</p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        {formatDate(interview.interview_date)}
                      </td>

                      <td className="px-6 py-4">
                        {interview.interview_round}
                      </td>

                      <td className="px-6 py-4">
                        {interview.interview_type}
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={interview.status || "Scheduled"}
                          onChange={(e) =>
                            updateStatus(interview, e.target.value)
                          }
                          className="rounded-lg border px-2 py-1"
                        >
                          <option>Scheduled</option>
                          <option>Completed</option>
                          <option>Cancelled</option>
                        </select>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <button
                          onClick={() => openEditForm(interview)}
                          className="mr-3 font-medium text-indigo-600 hover:underline"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteInterview(interview.id)}
                          className="font-medium text-red-600 hover:underline"
                        >
                          Delete
                        </button>

                        {interview.interview_link && (
                          <a
                            href={interview.interview_link}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-3 font-medium text-green-600 hover:underline"
                          >
                            Link
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
