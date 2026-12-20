import { useMemo, useState } from "react";
import ApplicationFilters, {
  type StatusFilter,
} from "./components/ApplicationFilters";
import ApplicationsList from "./components/ApplicationsList";
import ApplicationForm from "./components/ApplicationForm";
import DashboardSummary from "./components/DashboardSummary";
import { useApplications } from "./hooks/useApplications";
import type {
  Application,
  ApplicationFormValues,
} from "./types/application";
import "./App.css";

function App() {
  const {
    applications,
    error,
    addApplication,
    updateApplication,
    deleteApplication,
  } = useApplications();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [activeApplication, setActiveApplication] = useState<
    Application | undefined
  >();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return applications.filter((application) => {
      const matchesStatus = status === "All" || application.status === status;
      const matchesSearch =
        query.length === 0 ||
        [application.company, application.role, application.location].some(
          (value) => value.toLocaleLowerCase().includes(query),
        );

      return matchesStatus && matchesSearch;
    });
  }, [applications, search, status]);

  function handleDelete(application: Application) {
    if (window.confirm(`Delete the application to ${application.company}?`)) {
      deleteApplication(application.id);
    }
  }

  function handleSave(values: ApplicationFormValues): boolean {
    return activeApplication
      ? updateApplication(activeApplication.id, values)
      : addApplication(values);
  }

  function openCreateForm() {
    setActiveApplication(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(application: Application) {
    setActiveApplication(application);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setActiveApplication(undefined);
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Placement Tracker home">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span>Placement Tracker</span>
        </a>
        <span className="topbar-label">PERSONAL WORKSPACE</span>
      </header>

      <div className="dashboard-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">Your career journey</p>
            <h1>Applications</h1>
            <p className="page-description">
              Keep your job search organized, one opportunity at a time.
            </p>
          </div>
          <button
            className="button button-primary add-application-button"
            type="button"
            onClick={openCreateForm}
          >
            <span aria-hidden="true">+</span> Add application
          </button>
        </section>

        {error && (
          <div className="storage-alert" role="alert">
            <strong>Storage issue</strong>
            <span>{error}</span>
          </div>
        )}

        <DashboardSummary applications={applications} />

        <section className="list-section">
          <div className="section-heading">
            <div>
              <h2>All applications</h2>
              <p>
                {filteredApplications.length}{" "}
                {filteredApplications.length === 1 ? "opportunity" : "opportunities"}
              </p>
            </div>
          </div>

          <ApplicationFilters
            search={search}
            status={status}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />

          <ApplicationsList
            applications={filteredApplications}
            hasFilters={search.trim().length > 0 || status !== "All"}
            onAdd={openCreateForm}
            onEdit={openEditForm}
            onDelete={handleDelete}
          />
        </section>
      </div>

      {isFormOpen && (
        <ApplicationForm
          key={activeApplication?.id ?? "new"}
          application={activeApplication}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}
    </main>
  );
}

export default App;
