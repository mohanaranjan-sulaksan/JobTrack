
export default function ApplicationDetails({ application, onBack, onEdit }) {
  if (!application) return null;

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
          <div className="bg-indigo-600 p-7 text-white">
            <p className="text-indigo-200 text-sm">Application Details</p>
            <h1 className="text-3xl font-bold mt-2">
              {application.company_name}
            </h1>
            <p className="mt-2 text-indigo-100">
              {application.position}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {details.map(([label, value]) => (
                <div key={label} className="border-b border-slate-100 pb-4">
                  <p className="text-sm text-slate-500 mb-2">{label}</p>

                  {label === "Job URL" && value ? (
                    <a
                      href={value}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 break-all hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="font-semibold text-slate-800 whitespace-pre-wrap break-words">
                      {value || "-"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => onEdit(application)}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-white font-semibold hover:bg-indigo-700"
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
