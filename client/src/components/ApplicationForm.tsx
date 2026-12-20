
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  type Application,
  type ApplicationFormValues,
  type ApplicationStatus,
  type ApplicationType,
} from "../types/application";

interface ApplicationFormProps {
  application?: Application;
  isSaving?: boolean;
  onSave: (values: ApplicationFormValues) => Promise<boolean>;
  onCancel: () => void;
}

interface FormErrors {
  company?: string;
  role?: string;
  appliedDate?: string;
  jobUrl?: string;
}

function isValidJobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function ApplicationForm({
  application,
  isSaving = false,
  onSave,
  onCancel,
}: ApplicationFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [company, setCompany] = useState(application?.company ?? "");
  const [role, setRole] = useState(application?.role ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(
    application?.status ?? "Wishlist",
  );
  const [appliedDate, setAppliedDate] = useState(
    application?.appliedDate ?? new Date().toISOString().slice(0, 10),
  );
  const [deadline, setDeadline] = useState(application?.deadline ?? "");
  const [type, setType] = useState<ApplicationType>(
    application?.type ?? "Internship",
  );
  const [location, setLocation] = useState(application?.location ?? "");
  const [jobUrl, setJobUrl] = useState(application?.jobUrl ?? "");
  const [notes, setNotes] = useState(application?.notes ?? "");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};

    if (!company.trim()) nextErrors.company = "Enter a company name.";
    if (!role.trim()) nextErrors.role = "Enter a role or position.";
    if (!appliedDate) nextErrors.appliedDate = "Choose the date you applied.";

    if (jobUrl.trim() && !isValidJobUrl(jobUrl.trim())) {
      nextErrors.jobUrl = "Enter a valid URL starting with http:// or https://.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    void onSave({
      company: company.trim(),
      role: role.trim(),
      status,
      appliedDate,
      deadline,
      type,
      location: location.trim(),
      jobUrl: jobUrl.trim(),
      notes: notes.trim(),
    }).then((saved) => {
      if (saved) onCancel();
    });
  }

  return (
    <dialog
      className="application-dialog"
      ref={dialogRef}
      aria-labelledby="application-form-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <form className="application-form" onSubmit={handleSubmit} noValidate>
        <header className="form-heading">
          <div>
            <p className="eyebrow">
              {application ? "Update details" : "New opportunity"}
            </p>
            <h2 id="application-form-title">
              {application ? "Edit application" : "Add application"}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close application form"
            onClick={onCancel}
          >
            ×
          </button>
        </header>

        <div className="form-grid">
          <label className="form-field">
            <span>Company *</span>
            <input
              autoFocus
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              aria-invalid={Boolean(errors.company)}
              placeholder="e.g. Google"
              maxLength={100}
            />
            {errors.company && <span className="field-error">{errors.company}</span>}
          </label>

          <label className="form-field">
            <span>Role or position *</span>
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              aria-invalid={Boolean(errors.role)}
              placeholder="e.g. Software Developer Intern"
              maxLength={120}
            />
            {errors.role && <span className="field-error">{errors.role}</span>}
          </label>

          <label className="form-field">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ApplicationStatus)
              }
            >
              {APPLICATION_STATUSES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Applied date *</span>
            <input
              type="date"
              value={appliedDate}
              onChange={(event) => setAppliedDate(event.target.value)}
              aria-invalid={Boolean(errors.appliedDate)}
            />
            {errors.appliedDate && (
              <span className="field-error">{errors.appliedDate}</span>
            )}
          </label>

          <label className="form-field">
            <span>Deadline</span>
            <input
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Employment type</span>
            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as ApplicationType)
              }
            >
              {APPLICATION_TYPES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Location</span>
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Remote or Pune"
              maxLength={100}
            />
          </label>

          <label className="form-field form-field-wide">
            <span>Job posting URL</span>
            <input
              type="url"
              value={jobUrl}
              onChange={(event) => setJobUrl(event.target.value)}
              aria-invalid={Boolean(errors.jobUrl)}
              placeholder="https://company.com/careers/role"
              maxLength={2048}
            />
            {errors.jobUrl && <span className="field-error">{errors.jobUrl}</span>}
          </label>

          <label className="form-field form-field-wide">
            <span>Notes</span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add a reminder or useful details"
              rows={3}
              maxLength={1000}
            />
          </label>
        </div>

        <footer className="form-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="button button-primary"
            type="submit"
            disabled={isSaving}
          >
            {isSaving
              ? "Saving..."
              : application
                ? "Save changes"
                : "Add application"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

export default ApplicationForm;
