
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const API = "http://localhost:5000/api";

const STATUS_COLORS = {
  Applied: "#6366f1",
  Interview: "#0ea5e9",
  Offer: "#10b981",
  Rejected: "#ef4444",
  Shortlisted: "#f59e0b",
};

export default function Analytics({ applications = [], token, onBack }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await axios.get(`${API}/interviews`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInterviews(response.data);
      } catch (error) {
        console.error("Could not load interview analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchInterviews();
    } else {
      setLoading(false);
    }
  }, [token]);

  const statuses = ["Applied", "Shortlisted", "Interview", "Offer", "Rejected"];

  const statusData = statuses
    .map((status) => ({
      name: status,
      value: applications.filter((app) => app.status === status).length,
      color: STATUS_COLORS[status],
    }))
    .filter((item) => item.value > 0);

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.getFullYear();

    const count = applications.filter((app) => {
      if (!app.application_date) return false;

      const applicationDate = new Date(app.application_date);

      return (
        applicationDate.getMonth() === date.getMonth() &&
        applicationDate.getFullYear() === year
      );
    }).length;

    return { month, applications: count };
  });

  const upcomingInterviews = interviews.filter(
    (item) =>
      new Date(item.interview_date) >= new Date() &&
      (item.status || "Scheduled") === "Scheduled"
  ).length;

  const completedInterviews = interviews.filter(
    (item) => item.status === "Completed"
  ).length;

  const totalApplications = applications.length;
  const totalInterviews = interviews.length;
  const totalOffers = applications.filter(
    (app) => app.status === "Offer"
  ).length;
  const totalRejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const responseRate =
    totalApplications > 0
      ? Math.round(
          ((totalInterviews + totalOffers) / totalApplications) * 100
        )
      : 0;

  const offerRate =
    totalApplications > 0
      ? Math.round((totalOffers / totalApplications) * 100)
      : 0;

  const cards = [
    {
      title: "Total Applications",
      value: totalApplications,
      icon: "📁",
      color: "bg-indigo-50 text-indigo-600",
      description: "Applications submitted",
    },
    {
      title: "Total Interviews",
      value: totalInterviews,
      icon: "🎯",
      color: "bg-blue-50 text-blue-600",
      description: "Interview opportunities",
    },
    {
      title: "Upcoming Interviews",
      value: upcomingInterviews,
      icon: "📅",
      color: "bg-amber-50 text-amber-600",
      description: "Scheduled interviews",
    },
    {
      title: "Job Offers",
      value: totalOffers,
      icon: "🏆",
      color: "bg-emerald-50 text-emerald-600",
      description: "Offers received",
    },
  ];

  const tooltipStyle = {
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  };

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
              <p className="text-xs text-slate-500">Career Analytics</p>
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
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-indigo-600">
            PERFORMANCE OVERVIEW
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Analytics Dashboard
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Understand your job search progress and track your career opportunities.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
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
                {loading && card.title !== "Total Applications"
                  ? "..."
                  : card.value}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {card.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Completed Interviews
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {loading ? "..." : completedInterviews}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Interviews marked as completed
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Response & Interview Rate
            </p>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {responseRate}%
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Based on interviews and offers relative to applications
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Offer Rate
            </p>
            <p className="mt-3 text-3xl font-bold text-indigo-600">
              {offerRate}%
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Offers received relative to applications
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Applications by Status
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Distribution of your job applications.
              </p>
            </div>

            <div className="h-80">
              {totalApplications === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="mb-3 text-4xl">📊</span>
                  <p className="font-semibold text-slate-700">
                    No application data available
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Add applications to see your status breakdown.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      outerRadius={105}
                      innerRadius={55}
                      paddingAngle={3}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                          stroke="white"
                          strokeWidth={3}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Monthly Applications
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your application activity over the last six months.
              </p>
            </div>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#6366f1"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              Application Status Summary
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              A detailed breakdown of your current job search.
            </p>
          </div>

          <div className="space-y-5">
            {statuses.map((status) => {
              const count = applications.filter(
                (app) => app.status === status
              ).length;

              const percentage =
                totalApplications > 0
                  ? (count / totalApplications) * 100
                  : 0;

              return (
                <div key={status}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[status] }}
                      />
                      <span className="text-sm font-medium text-slate-700">
                        {status}
                      </span>
                    </div>

                    <span className="text-sm font-semibold text-slate-700">
                      {count}
                      <span className="ml-2 text-slate-400">
                        ({Math.round(percentage)}%)
                      </span>
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: STATUS_COLORS[status],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          JobTrack · Stay organized. Stay prepared. Get hired.
        </p>
      </main>
    </div>
  );
}
