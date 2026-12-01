
import { useEffect, useState } from "react";
import axios from "axios";
import Interviews from "./Interviews";
import Analytics from "./Analytics";
import Notifications from "./Notifications";

const API = "http://localhost:5000/api";
const api = axios.create({ baseURL: API });

const emptyForm = () => ({
  company_name: "",
  position: "",
  job_type: "Internship",
  location: "",
  application_date: new Date().toISOString().split("T")[0],
  status: "Applied",
  job_url: "",
  notes: "",
});

// APPLICATION DETAILS COMPONENT
function ApplicationDetails({ application, onBack, onEdit }) {
  if (!application) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold">Application not found</h2>
          <button onClick={onBack} className="mt-4 text-indigo-600">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const details = [
    ["Company Name", application.company_name],
    ["Position", application.position],
    ["Job Type", application.job_type],
    ["Location", application.location],
    [
      "Application Date",
      application.application_date
        ? new Date(application.application_date).toLocaleDateString()
        : "-",
    ],
    ["Status", application.status],
    ["Job URL", application.job_url],
    ["Notes", application.notes],
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-5 sm:p-8 lg:p-10">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 text-indigo-600 font-semibold hover:text-indigo-800"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-indigo-600 text-white p-8">
            <p className="text-indigo-200 text-sm font-medium">
              APPLICATION DETAILS
            </p>
            <h1 className="text-3xl font-bold mt-3">
              {application.company_name}
            </h1>
            <p className="mt-2 text-indigo-100">
              {application.position}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="border-b border-slate-100 pb-4"
                >
                  <p className="text-sm text-slate-400 mb-2">{label}</p>

                  {label === "Job URL" && value ? (
                    <a
                      href={value}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:underline break-all"
                    >
                      Open Job Posting
                    </a>
                  ) : (
                    <p className="font-medium text-slate-800 whitespace-pre-wrap break-words">
                      {value || "-"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-8">
              <button
                onClick={onBack}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600"
              >
                Back
              </button>

              <button
                onClick={() => onEdit(application)}
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                Edit Application
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("jobtrack_token")
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("jobtrack_user") || "null")
  );

  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [page, setPage] = useState("login");

  const [authError, setAuthError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [form, setForm] = useState(emptyForm());
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("jobtrack_token");
    localStorage.removeItem("jobtrack_user");

    setToken(null);
    setUser(null);
    setApplications([]);
    setSelectedApplication(null);
    setPage("login");
    setAuthError("");
    setError("");
    setSuccess("");
  };

  // LOAD APPLICATIONS
  const fetchApplications = async (currentToken) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/applications", {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      setApplications(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Could not load applications. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchApplications(token);
    }
  }, [token]);

  // LOGIN AND REGISTER
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint =
        page === "register" ? "/auth/register" : "/auth/login";

      const payload =
        page === "register"
          ? authForm
          : {
              email: authForm.email,
              password: authForm.password,
            };

      const response = await api.post(endpoint, payload);

      localStorage.setItem("jobtrack_token", response.data.token);
      localStorage.setItem(
        "jobtrack_user",
        JSON.stringify(response.data.user)
      );

      setUser(response.data.user);
      setToken(response.data.token);
      setPage("dashboard");

      setAuthForm({
        name: "",
        email: "",
        password: "",
      });
    } catch (err) {
      setAuthError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ADD APPLICATION MODAL
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowModal(true);
  };

  // EDIT APPLICATION MODAL
  const openEditModal = (application) => {
    setEditingId(application.id);

    setForm({
      company_name: application.company_name || "",
      position: application.position || "",
      job_type: application.job_type || "Internship",
      location: application.location || "",
      application_date: application.application_date
        ? String(application.application_date).slice(0, 10)
        : "",
      status: application.status || "Applied",
      job_url: application.job_url || "",
      notes: application.notes || "",
    });

    setShowModal(true);
  };

  // SAVE APPLICATION
  const handleSaveApplication = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/applications/${editingId}`, form, {
          headers: authHeaders,
        });

        setSuccess("Application updated successfully!");
      } else {
        await api.post("/applications", form, {
          headers: authHeaders,
        });

        setSuccess("Application added successfully!");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm());

      await fetchApplications(token);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Failed to save application. Please try again."
      );
    }
  };

  // DELETE APPLICATION
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      await api.delete(`/applications/${id}`, {
        headers: authHeaders,
      });

      setApplications((prev) =>
        prev.filter((application) => application.id !== id)
      );

      if (selectedApplication?.id === id) {
        setSelectedApplication(null);
        setPage("dashboard");
      }

      setSuccess("Application deleted successfully!");
      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message || "Could not delete application."
      );
    }
  };

  // VIEW APPLICATION DETAILS
  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    setPage("details");
  };

  // FILTER APPLICATIONS
  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.company_name
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      application.position
        ?.toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  // DASHBOARD STATISTICS
  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
      color: "text-indigo-600",
    },
    {
      label: "Applied",
      value: applications.filter((a) => a.status === "Applied").length,
      color: "text-blue-600",
    },
    {
      label: "Interviews",
      value: applications.filter((a) => a.status === "Interview").length,
      color: "text-amber-600",
    },
    {
      label: "Offers",
      value: applications.filter((a) => a.status === "Offer").length,
      color: "text-emerald-600",
    },
  ];

  const statusStyle = (status) => {
    const styles = {
      Applied: "bg-blue-50 text-blue-700",
      Interview: "bg-amber-50 text-amber-700",
      Offer: "bg-emerald-50 text-emerald-700",
      Rejected: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  // LOGIN / REGISTER PAGE
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">
          <div className="hidden md:flex bg-indigo-700 text-white p-12 flex-col justify-between">
            <div>
              <h1 className="text-3xl font-bold">JobTrack.</h1>
              <p className="text-indigo-200 mt-3">
                Your career journey, organised.
              </p>
            </div>

            <div>
              <h2 className="text-4xl font-bold leading-tight">
                Take control of your job search.
              </h2>
              <p className="text-indigo-100 mt-5 leading-7">
                Track applications, manage interviews and organise your career
                opportunities in one place.
              </p>
            </div>

            <p className="text-indigo-200 text-sm">© 2026 JobTrack.</p>
          </div>

          <div className="p-8 sm:p-12">
            <div className="md:hidden mb-8">
              <h1 className="text-3xl font-bold text-indigo-700">
                JobTrack.
              </h1>
            </div>

            <h2 className="text-3xl font-bold text-slate-800">
              {page === "register" ? "Create account" : "Welcome back!"}
            </h2>

            <p className="text-slate-500 mt-2 mb-8">
              {page === "register"
                ? "Register to start tracking your applications."
                : "Sign in to continue to your dashboard."}
            </p>

            {authError && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-5">
              {page === "register" && (
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Enter your name"
                    className="form-input"
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, name: e.target.value })
                    }
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  className="form-input"
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700">
                  Password
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Enter your password"
                  className="form-input"
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, password: e.target.value })
                  }
                />
              </div>

              <button
                disabled={authLoading}
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
              >
                {authLoading
                  ? "Please wait..."
                  : page === "register"
                    ? "Create Account"
                    : "Sign In"}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-7">
              {page === "register"
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                onClick={() => {
                  setPage(page === "login" ? "register" : "login");
                  setAuthError("");
                }}
                className="ml-2 text-indigo-600 font-semibold hover:underline"
              >
                {page === "login" ? "Register" : "Sign In"}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // APPLICATION DETAILS PAGE
  if (page === "details") {
    return (
      <ApplicationDetails
        application={selectedApplication}
        onBack={() => setPage("dashboard")}
        onEdit={(application) => {
          setPage("dashboard");
          openEditModal(application);
        }}
      />
    );
  }

  // INTERVIEWS PAGE
  if (page === "interviews") {
    return <Interviews onBack={() => setPage("dashboard")} />;
  }

  // ANALYTICS PAGE
  if (page === "analytics") {
    return (
      <Analytics
        applications={applications}
        token={token}
        onBack={() => setPage("dashboard")}
      />
    );
  }

  // NOTIFICATIONS PAGE
  if (page === "notifications") {
    return (
      <Notifications
        token={token}
        onBack={() => setPage("dashboard")}
      />
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col p-6">
        <h1 className="text-2xl font-bold mb-12">
          JobTrack<span className="text-indigo-400">.</span>
        </h1>

        <div className="text-xs uppercase tracking-widest text-slate-400 mb-4">
          Workspace
        </div>

        <button
          onClick={() => setPage("dashboard")}
          className={`w-full text-left rounded-xl px-4 py-3 font-medium ${
            page === "dashboard"
              ? "bg-indigo-600 text-white"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          ▦ Dashboard
        </button>

        <button
          onClick={() => setPage("interviews")}
          className="mt-3 w-full text-left rounded-xl px-4 py-3 font-medium text-slate-300 hover:bg-slate-800"
        >
          ◷ Interviews
        </button>

        <button
          onClick={() => setPage("analytics")}
          className="mt-3 w-full text-left rounded-xl px-4 py-3 font-medium text-slate-300 hover:bg-slate-800"
        >
          📊 Analytics
        </button>

        <button
          onClick={() => setPage("notifications")}
          className="mt-3 w-full text-left rounded-xl px-4 py-3 font-medium text-slate-300 hover:bg-slate-800"
        >
          🔔 Notifications
        </button>

        <div className="mt-auto border-t border-slate-700 pt-5">
          <p className="font-medium text-sm">{user?.name || "User"}</p>
          <p className="text-xs text-slate-400 mt-1 break-all">
            {user?.email}
          </p>

          <button
            onClick={logout}
            className="mt-5 w-full text-left text-sm text-slate-300 hover:text-white"
          >
            ↪ Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-9">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Dashboard
            </h2>
            <p className="text-slate-500 mt-1">
              Here's an overview of your job applications.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-slate-600">
              Hi, {user?.name}
            </span>

            <button
              onClick={openAddModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold shadow-sm transition"
            >
              + Add Application
            </button>

            <button
              onClick={logout}
              className="md:hidden text-sm text-red-600 font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
            {success}
            <button
              onClick={() => setSuccess("")}
              className="float-right font-bold"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
            >
              <div className="text-sm text-slate-500">{stat.label}</div>
              <div className={`text-3xl font-bold mt-3 ${stat.color}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <div className="flex flex-col lg:flex-row justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  My Applications
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Manage and monitor your applications.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search company or position..."
                  className="form-input sm:w-64"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  className="form-input sm:w-40"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Applied">Applied</option>
                  <option value="Interview">Interview</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Loading applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-4">📋</div>
              <h4 className="font-semibold text-slate-700">
                No applications found
              </h4>
              <p className="text-sm text-slate-500 mt-2">
                Add your first job application to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Position</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => (
                    <tr
                      key={application.id}
                      className="hover:bg-slate-50 transition"
                    >
                      <td className="px-6 py-5 font-semibold text-slate-800">
                        {application.company_name}
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        {application.position}
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        {application.job_type || "-"}
                      </td>

                      <td className="px-6 py-5 text-slate-600 whitespace-nowrap">
                        {application.application_date
                          ? new Date(
                              application.application_date
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyle(application.status)}`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleViewApplication(application)
                            }
                            className="text-emerald-600 hover:text-emerald-800 text-sm font-medium"
                          >
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(application)}
                            className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(application.id)}
                            className="text-red-500 hover:text-red-700 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-8">
          JobTrack © 2026 · Manage your career journey
        </p>
      </main>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Application" : "Add Application"}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Enter the job application details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingId(null);
                }}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSaveApplication}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2">
                  Company Name *
                </label>
                <input
                  required
                  className="form-input"
                  placeholder="e.g. Rootcode"
                  value={form.company_name}
                  onChange={(e) =>
                    setForm({ ...form, company_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Position *
                </label>
                <input
                  required
                  className="form-input"
                  placeholder="e.g. Software Engineer Intern"
                  value={form.position}
                  onChange={(e) =>
                    setForm({ ...form, position: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Job Type
                  </label>
                  <select
                    className="form-input"
                    value={form.job_type}
                    onChange={(e) =>
                      setForm({ ...form, job_type: e.target.value })
                    }
                  >
                    <option>Internship</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Remote</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Location
                  </label>
                  <input
                    className="form-input"
                    placeholder="e.g. Colombo"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Application Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.application_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        application_date: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Status
                  </label>
                  <select
                    className="form-input"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Offer</option>
                    <option>Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Job URL
                </label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={form.job_url}
                  onChange={(e) =>
                    setForm({ ...form, job_url: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Notes
                </label>
                <textarea
                  rows="3"
                  className="form-input"
                  placeholder="Add additional notes..."
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingId(null);
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  {editingId ? "Save Changes" : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
