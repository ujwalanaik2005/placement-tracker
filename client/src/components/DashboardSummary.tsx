import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationStatus,
} from "../types/application";

interface DashboardSummaryProps {
  applications: Application[];
}

const STATUS_TONES: Record<ApplicationStatus, string> = {
  Applied: "blue",
  Interview: "purple",
  Selected: "green",
  Rejected: "red",
};

function DashboardSummary({ applications }: DashboardSummaryProps) {
  const counts = applications.reduce<Record<ApplicationStatus, number>>(
    (result, application) => {
      result[application.status] += 1;
      return result;
    },
    { Applied: 0, Interview: 0, Selected: 0, Rejected: 0 },
  );

  return (
    <section className="summary-grid" aria-label="Application summary">
      <article className="summary-card summary-card-total">
        <span className="summary-label">Total applications</span>
        <strong className="summary-value">{applications.length}</strong>
        <span className="summary-hint">Across all statuses</span>
      </article>
      {APPLICATION_STATUSES.map((status) => (
        <article className="summary-card" key={status}>
          <span className="summary-label">{status}</span>
          <strong className={`summary-value tone-${STATUS_TONES[status]}`}>
            {counts[status]}
          </strong>
          <span className="summary-hint">
            {status === "Interview" ? "In progress" : "Applications"}
          </span>
        </article>
      ))}
    </section>
  );
}

export default DashboardSummary;
