
import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationStatus,
} from "../types/application";

interface DashboardSummaryProps {
  applications: Application[];
}

const STATUS_TONES: Record<ApplicationStatus, string> = {
  Wishlist: "gray",
  Applied: "blue",
  Test: "orange",
  Interview: "purple",
  Offer: "green",
  Rejected: "red",
};

function DashboardSummary({ applications }: DashboardSummaryProps) {
  const counts = applications.reduce<Record<ApplicationStatus, number>>(
    (result, application) => {
      result[application.status] += 1;
      return result;
    },
    {
      Wishlist: 0,
      Applied: 0,
      Test: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    },
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  const upcomingDeadlines = applications.filter((application) => {
    if (!application.deadline) return false;

    const deadline = new Date(`${application.deadline}T00:00:00`);

    return deadline >= today && deadline <= nextWeek;
  }).length;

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
          <span className="summary-hint">Applications</span>
        </article>
      ))}

      <article className="summary-card">
        <span className="summary-label">Upcoming deadlines</span>
        <strong className="summary-value">{upcomingDeadlines}</strong>
        <span className="summary-hint">Within 7 days</span>
      </article>
    </section>
  );
}

export default DashboardSummary;
