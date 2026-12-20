
import { useEffect, useMemo, useState } from "react";
import AuthForm from "./components/AuthForm";
import ApplicationFilters, {
  type StatusFilter,
} from "./components/ApplicationFilters";
import ApplicationsList from "./components/ApplicationsList";
import ApplicationForm from "./components/ApplicationForm";
import DashboardSummary from "./components/DashboardSummary";
import { useApplications } from "./hooks/useApplications";
import {
  archiveAndRemoveLegacyApplications,
  exportLegacyApplications,
  readLegacyApplications,
} from "./lib/applicationStorage";
import {
  clearAuthToken,
  getAuthToken,
  listApplications,
  createApplication,
  type AuthUser,
} from "./lib/applicationApi";
import type {
  Application,
  ApplicationFormValues,
} from "./types/application";
import "./App.css";

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const {
    applications,
    error,
    success,
    isLoading,
    isSaving,
    replaceApplications,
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
  const [legacyApplications, setLegacyApplications] = useState<
    Application[] | null
  >(null);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationComplete, setMigrationComplete] = useState(false);

  useEffect(() => {
    const token = getAuthToken();

    if (!token) {
      setIsCheckingSession(false);
      return;
    }

    let cancelled = false;

    async function restoreSession() {
      try {
        const data = await listApplications();

        if (!cancelled) {
          replaceApplications(data);
          setUser({
            id: "authenticated-user",
            name: "Welcome back",
            email: "",
          });
        }
      } catch {
        clearAuthToken();

        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsCheckingSession(false);
        }
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, [replaceApplications]);

  useEffect(() => {
    if (!user) return;

    try {
      setLegacyApplications(readLegacyApplications());
    } catch (cause) {
      setMigrationError(
        cause instanceof Error
          ? cause.message
          : "Local applications could not be read.",
      );
    }
  }, [user]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return applications.filter((application) => {
      const matchesStatus =
        status === "All" || application.status === status;

      const matchesSearch =
        query.length === 0 ||
        [application.company, application.role, application.location].some(
          (value) => value.toLocaleLowerCase().includes(query),
        );

      return matchesStatus && matchesSearch;
    });
  }, [applications, search, status]);

  function handleAuthenticated(authenticatedUser: AuthUser) {
    setUser(authenticatedUser);
    setSearch("");
    setStatus("All");
    setLegacyApplications(null);
    setMigrationError(null);

    void listApplications()
      .then(replaceApplications)
      .catch((cause) => {
        setMigrationError(
          cause instanceof Error
            ? cause.message
            : "Applications could not be loaded.",
        );
      });
  }

  function handleLogout() {
    clearAuthToken();
    setUser(null);
    replaceApplications([]);
    setLegacyApplications(null);
    setMigrationError(null);
    setMigrationComplete(false);
    setIsFormOpen(false);
    setActiveApplication(undefined);
  }

  async function handleDelete(application: Application) {
    if (window.confirm(`Delete the application to ${application.company}?`)) {
      await deleteApplication(application.id);
    }
  }

  function handleSave(values: ApplicationFormValues): Promise<boolean> {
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

  async function handleMigration() {
    if (!legacyApplications || isMigrating) return;

    if (
      !window.confirm(
        `Import ${legacyApplications.length} saved applications to your account? Your local data will remain until the import is verified and backed up.`,
      )
    ) {
      return;
    }

    setIsMigrating(true);
    setMigrationError(null);

    try {
      const imported = [];

      for (const application of legacyApplications) {
        const {
          id,
          createdAt: _createdAt,
          updatedAt: _updatedAt,
          ...values
        } = application;

        imported.push(await createApplication(values, id));
      }

      const serverApplications = await listApplications();
      const serverIds = new Set(
        serverApplications.map((application) => application.id),
      );

      if (imported.some((application) => !serverIds.has(application.id))) {
        throw new Error(
          "The server could not verify every imported application. Your original local data was kept; retry the import.",
        );
      }

      archiveAndRemoveLegacyApplications(legacyApplications);
      replaceApplications(serverApplications);
      setLegacyApplications(null);
      setMigrationComplete(true);
    } catch (cause) {
      setMigrationError(
        cause instanceof Error
          ? cause.message
          : "Import could not be completed. Your original local data was kept.",
      );
    } finally {
      setIsMigrating(false);
    }
  }

  function handleExport() {
    try {
      exportLegacyApplications();
    } catch (cause) {
      setMigrationError(
        cause instanceof Error
          ? cause.message
          : "Local data could not be exported.",
      );
    }
  }

  if (isCheckingSession) {
    return (
      <main className="auth-page">
        <p role="status">Checking your session...</p>
      </main>
    );
  }

  if (!user) {
    return <AuthForm onAuthenticated={handleAuthenticated} />;
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Placement Tracker home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Placement Tracker</span>
        </a>

        <div className="topbar-actions">
          <span className="topbar-label">{user.name}</span>
          <button
            className="text-button"
            type="button"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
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
            <strong>Request issue</strong>
            <span>{error}</span>
          </div>
        )}

        {isLoading && <p role="status">Loading applications...</p>}
        {isSaving && <p role="status">Saving changes...</p>}
        {success && <p role="status">{success}</p>}

        {migrationError && (
          <div className="storage-alert" role="alert">
            <strong>Local data import issue</strong>
            <span>{migrationError}</span>
            <button
              className="text-button"
              type="button"
              onClick={handleExport}
            >
              Export local data
            </button>
          </div>
        )}

        {legacyApplications && (
          <section
            className="migration-notice"
            aria-label="Import local applications"
          >
            <div>
              <strong>
                {legacyApplications.length} saved{" "}
                {legacyApplications.length === 1
                  ? "application"
                  : "applications"}{" "}
                on this device
              </strong>
              <p>
                Import them to your account? The original local data will be
                backed up before it is removed.
              </p>
            </div>

            <button
              className="button button-primary"
              type="button"
              onClick={() => void handleMigration()}
              disabled={isMigrating}
            >
              {isMigrating ? "Importing..." : "Review and import"}
            </button>

            <button
              className="text-button"
              type="button"
              onClick={handleExport}
            >
              Export local data
            </button>
          </section>
        )}

        {migrationComplete && (
          <p role="status">
            Local applications were imported and backed up on this device.
          </p>
        )}

        <DashboardSummary applications={applications} />

        <section className="list-section">
          <div className="section-heading">
            <div>
              <h2>All applications</h2>
              <p>
                {filteredApplications.length}{" "}
                {filteredApplications.length === 1
                  ? "opportunity"
                  : "opportunities"}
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
            isLoading={isLoading}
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
          isSaving={isSaving}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}
    </main>
  );
}

export default App;
