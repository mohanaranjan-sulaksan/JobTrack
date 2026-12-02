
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

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "interviews", label: "Interviews", icon: "◷" },
  { id: "analytics", label: "Analytics", icon: "▥" },
  { id: "notifications", label: "Notifications", icon: "♧" },
];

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
    <div className="min-h-screen bg-slate-50 p-5 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 text-indigo-600 font-semibold hover:text-indigo-800"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-700 to-violet-600 text-white p-8 sm:p-10">
            <p className="text-indigo-200 text-sm font-semibold tracking-widest">
              APPLICATION DETAILS
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold mt-4">
              {application.company_name}
            </h1>
            <p className="mt-2 text-indigo-100 text-lg">
              {application.position}
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
              {details.map(([label, value]) => (
                <div key={label} className="border-b border-slate-100 pb-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                    {label}
                  </p>

                  {label === "Job URL" && value ? (
                    <a
                      href={value}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:underline break-all font-medium"
                    >
                      Open Job Posting ↗
                    </a>
                  ) : (
                    <p className="font-semibold text-slate-800 whitespace-pre-wrap break-words">
                      {value || "-"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-9">
              <button
                onClick={onBack}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      setPage("dashboard");
      fetchApplications(token);
    }
  }, [token]);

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

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowModal(true);
  };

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

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    setPage("details");
  };

  const changePage = (newPage) => {
    setPage(newPage);
    setMobileMenuOpen(false);
    setError("");
    setSuccess("");
  };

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

  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: "▣",
      color: "indigo",
      description: "All submitted applications",
    },
    {
      label: "Applied",
      value: applications.filter((a) => a.status === "Applied").length,
      icon: "↗",
      color: "blue",
      description: "Waiting for a response",
    },
    {
      label: "Interviews",
      value: applications.filter((a) => a.status === "Interview").length,
      icon: "◷",
      color: "amber",
      description: "Interview opportunities",
    },
    {
      label: "Offers",
      value: applications.filter((a) => a.status === "Offer").length,
      icon: "✓",
      color: "emerald",
      description: "Offers received",
    },
  ];

  const statusStyle = (status) => {
    const styles = {
      Applied: "bg-blue-50 text-blue-700 ring-blue-100",
      Interview: "bg-amber-50 text-amber-700 ring-amber-100",
      Offer: "bg-emerald-50 text-emerald-700 ring-emerald-100",
      Rejected: "bg-red-50 text-red-700 ring-red-100",
      Shortlisted: "bg-violet-50 text-violet-700 ring-violet-100",
    };

    return styles[status] || "bg-slate-100 text-slate-700 ring-slate-200";
  };

  const statColors = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  // LOGIN / REGISTER PAGE
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">
          <div className="hidden md:flex bg-gradient-to-br from-indigo-700 to-violet-800 text-white p-12 flex-col justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                JobTrack<span className="text-indigo-300">.</span>
              </h1>
              <p className="text-indigo-200 mt-3">
                Your career journey, organised.
              </p>
            </div>

            <div>
              <div className="text-5xl mb-6">🚀</div>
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
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-indigo-100"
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
        onBack={() => changePage("dashboard")}
        onEdit={(application) => {
          setPage("dashboard");
          openEditModal(application);
        }}
      />
    );
  }

  if (page === "interviews") {
    return <Interviews onBack={() => changePage("dashboard")} />;
  }

  if (page === "analytics") {
    return (
      <Analytics
        applications={applications}
        token={token}
        onBack={() => changePage("dashboard")}
      />
    );
  }

  if (page === "notifications") {
    return (
      <Notifications
        token={token}
        onBack={() => changePage("dashboard")}
      />
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 lg:w-72 bg-slate-950 text-white flex-col p-6 shrink-0">
        <div className="mb-12">
          <h1 className="text-2xl font-bold tracking-tight">
            JobTrack<span className="text-indigo-400">.</span>
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            CAREER MANAGEMENT PLATFORM
          </p>
        </div>

        <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-4 px-3">
          Workspace
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => changePage(item.id)}
              className={`w-full flex items-center gap-3 text-left rounded-xl px-4 py-3.5 font-medium transition ${
                page === item.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <span className="text-xl w-6 text-center">{item.icon}</span>
              {item.label}
              {page === item.id && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full text-left px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition"
          >
            ↪ Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">
        {/* TOP BAR */}
        <header className="bg-white border-b border-slate-200 px-5 sm:px-8 lg:px-10 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Dashboard
                </h2>
                <span className="hidden sm:inline-flex text-xs font-semibold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">
                  Overview
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Welcome back, {user?.name || "User"}! Here's your career overview.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={openAddModal}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-5 py-3 rounded-xl font-semibold shadow-md shadow-indigo-100 transition text-sm sm:text-base"
              >
                + <span className="hidden sm:inline">Add Application</span>
                <span className="sm:hidden">Add</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden w-11 h-11 rounded-xl border border-slate-200 text-slate-700 text-xl"
                aria-label="Toggle navigation"
              >
                ☰
              </button>
            </div>
          </div>

          {/* MOBILE NAVIGATION */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-5 pt-4 border-t border-slate-100 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => changePage(item.id)}
                  className={`w-full flex items-center gap-3 text-left rounded-xl px-4 py-3 font-medium ${
                    page === item.id
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              ))}

              <button
                onClick={logout}
                className="w-full text-left px-4 py-3 text-red-600 font-medium"
              >
                ↪ Sign Out
              </button>
            </div>
          )}
        </header>

        <div className="p-5 sm:p-8 lg:p-10 max-w-[1600px] mx-auto">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 flex justify-between gap-3">
              {error}
              <button onClick={() => setError("")} className="font-bold">
                ×
              </button>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-700 flex justify-between gap-3">
              {success}
              <button
                onClick={() => setSuccess("")}
                className="font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition duration-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <h3 className="text-3xl font-bold text-slate-900 mt-3">
                      {stat.value}
                    </h3>
                  </div>

                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-bold ${statColors[stat.color]}`}
                  >
                    {stat.icon}
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-4">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>

          {/* APPLICATIONS SECTION */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 sm:p-7 border-b border-slate-100">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    My Applications
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage and monitor your job opportunities.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      ⌕
                    </span>
                    <input
                      type="text"
                      placeholder="Search applications..."
                      className="form-input sm:w-64 pl-9"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="form-input sm:w-44"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="All">All Status</option>
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="p-16 text-center">
                <div className="w-9 h-9 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500">Loading applications...</p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-12 sm:p-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-3xl mx-auto mb-5">
                  📋
                </div>

                <h4 className="font-bold text-slate-800 text-lg">
                  No applications found
                </h4>

                <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                  {applications.length === 0
                    ? "Start your career journey by adding your first job application."
                    : "Try changing your search or status filter."}
                </p>

                {applications.length === 0 && (
                  <button
                    onClick={openAddModal}
                    className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold"
                  >
                    + Add Your First Application
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[850px]">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Company</th>
                      <th className="px-6 py-4 font-semibold">Position</th>
                      <th className="px-6 py-4 font-semibold">Type</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredApplications.map((application) => (
                      <tr
                        key={application.id}
                        className="hover:bg-slate-50/80 transition"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                              {(application.company_name || "C")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <span className="font-semibold text-slate-800">
                              {application.company_name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-slate-600 text-sm">
                          {application.position}
                        </td>

                        <td className="px-6 py-5 text-slate-600 text-sm">
                          {application.job_type || "-"}
                        </td>

                        <td className="px-6 py-5 text-slate-600 text-sm whitespace-nowrap">
                          {application.application_date
                            ? new Date(
                                application.application_date
                              ).toLocaleDateString()
                            : "-"}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ring-1 ring-inset ${statusStyle(application.status)}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current mr-2" />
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
                              className="text-emerald-600 hover:text-emerald-800 text-sm font-semibold"
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(application)}
                              className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(application.id)}
                              className="text-red-500 hover:text-red-700 text-sm font-semibold"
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

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
              <p className="text-xs text-slate-500">
                Showing {filteredApplications.length} of {applications.length} applications
              </p>
            </div>
          </section>

          <p className="text-center text-xs text-slate-400 mt-8">
            JobTrack © 2026 · Manage your career journey
          </p>
        </div>
      </main>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 sm:p-7 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Application" : "Add Application"}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Enter your job application details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingId(null);
                }}
                className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 text-xl transition"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveApplication} className="p-6 sm:p-7 space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                  <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                  <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                  <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                  <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                    <option>Shortlisted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700">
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
                <label className="block text-sm font-semibold mb-2 text-slate-700">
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

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingId(null);
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-100"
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
