import type { Application } from "../types/application";

interface ApplicationsListProps {
  applications: Application[];
  isLoading?: boolean;
  hasFilters: boolean;
  onAdd: () => void;
  onEdit: (application: Application) => void;
  onDelete: (application: Application) => void;
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
}

function ApplicationActions({
  application,
  onEdit,
  onDelete,
}: {
  application: Application;
  onEdit: (application: Application) => void;
  onDelete: (application: Application) => void;
}) {
  return (
    <div className="row-actions">
      <button
        className="text-button"
        type="button"
        onClick={() => onEdit(application)}
        aria-label={`Edit ${application.role} at ${application.company}`}
      >
        Edit
      </button>
      <button
        className="text-button text-button-danger"
        type="button"
        onClick={() => onDelete(application)}
        aria-label={`Delete ${application.role} at ${application.company}`}
      >
        Delete
      </button>
    </div>
  );
}

function ApplicationsList({
  applications,
  isLoading = false,
  hasFilters,
  onAdd,
  onEdit,
  onDelete,
}: ApplicationsListProps) {
  if (applications.length === 0) {
    if (isLoading) return null;
    return (
      <section className="empty-state" aria-live="polite">
        <div className="empty-icon" aria-hidden="true">
          {hasFilters ? "⌕" : "+"}
        </div>
        <h3>{hasFilters ? "No matching applications" : "Your tracker is ready"}</h3>
        <p>
          {hasFilters
            ? "Try changing your search or status filter."
            : "Add your first application to start organizing your job search."}
        </p>
        {!hasFilters && (
          <button className="button button-primary" type="button" onClick={onAdd}>
            Add an application
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="applications-panel" aria-label="Applications">
      <div className="table-scroll">
        <table className="applications-table">
          <thead>
            <tr>
              <th scope="col">Company &amp; role</th>
              <th scope="col">Type</th>
              <th scope="col">Location</th>
              <th scope="col">Applied</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => (
              <tr key={application.id}>
                <td>
                  <span className="company-name">{application.company}</span>
                  <span className="role-name">{application.role}</span>
                </td>
                <td>{application.type}</td>
                <td>{application.location || "—"}</td>
                <td>{formatDate(application.appliedDate)}</td>
                <td>
                  <span
                    className={`status-badge status-${application.status.toLowerCase()}`}
                  >
                    {application.status}
                  </span>
                </td>
                <td>
                  <ApplicationActions
                    application={application}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="application-cards">
        {applications.map((application) => (
          <article className="application-card" key={application.id}>
            <div className="application-card-heading">
              <div>
                <h3 className="company-name">{application.company}</h3>
                <p className="role-name">{application.role}</p>
              </div>
              <span
                className={`status-badge status-${application.status.toLowerCase()}`}
              >
                {application.status}
              </span>
            </div>
            <dl className="application-details">
              <div>
                <dt>Type</dt>
                <dd>{application.type}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{application.location || "—"}</dd>
              </div>
              <div>
                <dt>Applied</dt>
                <dd>{formatDate(application.appliedDate)}</dd>
              </div>
            </dl>
            <ApplicationActions
              application={application}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

export default ApplicationsList;
