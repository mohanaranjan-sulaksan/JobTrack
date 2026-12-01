
import React, { useEffect, useState } from "react";
import axios from "axios";

function Notifications({ token, onBack }) {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };

        const [applicationsResponse, interviewsResponse] =
          await Promise.all([
            axios.get("http://localhost:5000/api/applications", config),
            axios.get("http://localhost:5000/api/interviews", config),
          ]);

        setApplications(applicationsResponse.data);
        setInterviews(interviewsResponse.data);
      } catch (error) {
        console.error("Error loading notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [token]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingInterviews = interviews.filter((interview) => {
    const interviewDate = new Date(interview.interview_date);
    return interviewDate >= today && interview.status === "Scheduled";
  });

  const todayInterviews = upcomingInterviews.filter((interview) => {
    const date = new Date(interview.interview_date);
    return date.toDateString() === today.toDateString();
  });

  const pendingApplications = applications.filter((application) =>
    ["Applied", "Shortlisted"].includes(application.status)
  );

  const NotificationCard = ({ title, description, type }) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex gap-4">
      <div className="text-2xl">
        {type === "interview" ? "📅" : type === "today" ? "🔔" : "📨"}
      </div>
      <div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={onBack}
          className="text-blue-600 hover:text-blue-800 mb-6 font-medium"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold text-slate-800">
          Notifications
        </h1>
        <p className="text-slate-500 mt-2 mb-8">
          Stay updated with your job applications and interviews.
        </p>

        {loading ? (
          <p className="text-slate-500">Loading notifications...</p>
        ) : (
          <div className="space-y-4">
            {todayInterviews.map((interview) => (
              <NotificationCard
                key={`today-${interview.id}`}
                title="Interview Today!"
                description={`${interview.company_name || "Your application"} - ${interview.interview_round || "Interview"} is scheduled for today.`}
                type="today"
              />
            ))}

            {upcomingInterviews
              .filter((interview) => {
                const date = new Date(interview.interview_date);
                return date.toDateString() !== today.toDateString();
              })
              .map((interview) => (
                <NotificationCard
                  key={interview.id}
                  title="Upcoming Interview"
                  description={`${interview.company_name || "Your application"} - ${interview.interview_round || "Interview"} on ${new Date(interview.interview_date).toLocaleString()}`}
                  type="interview"
                />
              ))}

            {pendingApplications.length > 0 && (
              <NotificationCard
                title="Applications to Follow Up"
                description={`You have ${pendingApplications.length} application(s) with status Applied or Shortlisted. Consider checking for updates.`}
                type="application"
              />
            )}

            {todayInterviews.length === 0 &&
              upcomingInterviews.length === 0 &&
              pendingApplications.length === 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                  <p className="text-4xl mb-3">🎉</p>
                  <h2 className="font-semibold text-slate-800">
                    You're all caught up!
                  </h2>
                  <p className="text-slate-500 mt-2">
                    No notifications at the moment.
                  </p>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
