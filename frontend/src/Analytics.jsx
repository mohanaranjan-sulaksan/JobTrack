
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
const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444"];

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

    fetchInterviews();
  }, [token]);

  const statuses = ["Applied", "Interview", "Offer", "Rejected"];

  const statusData = statuses.map((status) => ({
    name: status,
    value: applications.filter((app) => app.status === status).length,
  }));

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
      item.status === "Scheduled"
  ).length;

  const completedInterviews = interviews.filter(
    (item) => item.status === "Completed"
  ).length;

  const cards = [
    { title: "Total Applications", value: applications.length },
    { title: "Total Interviews", value: interviews.length },
    { title: "Upcoming Interviews", value: upcomingInterviews },
    { title: "Completed Interviews", value: completedInterviews },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-5 sm:p-8 lg:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Analytics
          </h1>
          <p className="mt-2 text-slate-500">
            Track your job search performance.
          </p>
        </div>

        <button
          onClick={onBack}
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <p className="text-sm text-slate-500">{card.title}</p>
            <h2 className="mt-3 text-3xl font-bold text-indigo-600">
              {loading && card.title !== "Total Applications"
                ? "..."
                : card.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-bold text-slate-800">
            Applications by Status
          </h2>

          <div className="h-80">
            {applications.length === 0 ? (
              <p className="pt-20 text-center text-slate-500">
                No application data available yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-bold text-slate-800">
            Monthly Applications
          </h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="applications"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
