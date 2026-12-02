
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function Notifications({ token, onBack }) {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const [applicationsResponse, interviewsResponse] = await Promise.all([
        axios.get(`${API}/applications`, config),
        axios.get(`${API}/interviews`, config),
      ]);

      setApplications(applicationsResponse.data);
      setInterviews(interviewsResponse.data);
    } catch (error) {
      console.error("Error loading notifications:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("jobtrack_token");
        localStorage.removeItem("jobtrack_user");
        window.location.reload();
        return;
      }

      setError("Could not load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.reload();
      return;
    }

    fetchNotifications();
  }, [token]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingInterviews = interviews.filter((interview) => {
    const interviewDate = new Date(interview.interview_date);
    return (
      interviewDate >= today &&
      (interview.status || "Scheduled") === "Scheduled"
    );
  });

  const todayInterviews = upcomingInterviews.filter((interview) => {
    return (
      new Date(interview.interview_date).toDateString() ===
      today.toDateString()
    );
  });

  const futureInterviews = upcomingInterviews.filter((interview) => {
    return (
      new Date(interview.interview_date).toDateString() !==
      today.toDateString()
    );
  });

  const pendingApplications = applications.filter((application) =>
    ["Applied", "Shortlisted"].includes(application.status)
  );

  const notificationItems = [
    ...todayInterviews.map((interview) => ({
      id: `today-${interview.id}`,
      category: "Today",
      type: "today",
      title: "Interview Today!",
      description: `${interview.company_name || "Your application"} - ${
        interview.interview_round || "Interview"
      } is scheduled for today.`,
      date: interview.interview_date,
    })),

    ...futureInterviews.map((interview) => ({
      id: `upcoming-${interview.id}`,
      category: "Upcoming",
      type: "interview",
      title: "Upcoming Interview",
      description: `${interview.company_name || "Your application"} - ${
        interview.interview_round || "Interview"
      }`,
      date: interview.interview_date,
    })),

    ...(pendingApplications.length > 0
      ? [
          {
            id: "pending-applications",
            category: "Follow-up",
            type: "application",
            title: "Applications to Follow Up",
            description: `You have ${pendingApplications.length} application(s) with status Applied or Shortlisted. Consider checking for updates.`,
            date: null,
          },
        ]
      : []),
  ];

  const filteredNotifications = notificationItems.filter((item) => {
    const matchesFilter = filter === "All" || item.category === filter;

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const formatDate = (date) =>
    new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const notificationStyle = (type) => {
    if (type === "today") {
      return {
        icon: "🔔",
        background: "bg-amber-50",
        color: "text-amber-600",
        badge: "bg-amber-50 text-amber-700",
      };
    }

    if (type === "interview") {
      return {
        icon: "📅",
        background: "bg-blue-50",
        color: "text-blue-600",
        badge: "bg-blue-50 text-blue-700",
      };
    }

    return {
      icon: "📨",
      background: "bg-indigo-50",
      color: "text-indigo-600",
      badge: "bg-indigo-50 text-indigo-700",
    };
  };

  const summaryCards = [
    {
      title: "Total Notifications",
      value: notificationItems.length,
      icon: "🔔",
      color: "bg-indigo-50 text-indigo-600",
      description: "All current reminders",
    },
    {
      title: "Interviews Today",
      value: todayInterviews.length,
      icon: "📅",
      color: "bg-amber-50 text-amber-600",
      description: "Interviews scheduled today",
    },
    {
      title: "Upcoming Interviews",
      value: futureInterviews.length,
      icon: "🎯",
      color: "bg-blue-50 text-blue-600",
      description: "Future scheduled interviews",
    },
    {
      title: "Follow-ups",
      value: pendingApplications.length,
      icon: "📨",
      color: "bg-emerald-50 text-emerald-600",
      description: "Applications to check",
    },
  ];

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
              <p className="text-xs text-slate-500">Notifications Center</p>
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
              STAY INFORMED
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Notifications
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Stay updated with your job applications and upcoming interviews.
            </p>
          </div>

          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={fetchNotifications}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <span className={`rounded-xl p-3 text-xl ${card.color}`}>
                  {card.icon}
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-slate-900">
                {loading ? "..." : card.value}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {card.description}
              </p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Your Notifications
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Important reminders about your career activities.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notifications..."
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option>All</option>
                <option>Today</option>
                <option>Upcoming</option>
                <option>Follow-up</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-14 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                🎉
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                {notificationItems.length === 0
                  ? "You're all caught up!"
                  : "No matching notifications"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {notificationItems.length === 0
                  ? "No notifications at the moment. We'll show reminders here when you have upcoming interviews or applications to follow up."
                  : "Try changing your search or notification filter."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((item) => {
                const style = notificationStyle(item.type);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 p-6 transition hover:bg-slate-50/70 sm:flex-row sm:items-start"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${style.background}`}
                    >
                      {style.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-900">
                          {item.title}
                        </h4>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}
                        >
                          {item.category}
                        </span>
                      </div>

                      <p className="text-sm leading-6 text-slate-600">
                        {item.description}
                      </p>

                      {item.date && (
                        <p className="mt-3 text-xs font-medium text-slate-400">
                          📅 {formatDate(item.date)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && filteredNotifications.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
              Showing {filteredNotifications.length} of{" "}
              {notificationItems.length} notifications
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          JobTrack · Stay organized. Stay prepared. Get hired.
        </p>
      </main>
    </div>
  );
}
