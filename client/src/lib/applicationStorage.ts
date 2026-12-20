import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  type Application,
} from "../types/application";

export const LEGACY_STORAGE_KEY = "placement-tracker:applications:v1";
export const LEGACY_BACKUP_KEY = "placement-tracker:applications:v1:backup";

function isApplication(value: unknown): value is Application {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const application = value as Record<string, unknown>;

  return (
    typeof application.id === "string" &&
    typeof application.company === "string" &&
    typeof application.role === "string" &&
    typeof application.status === "string" &&
    APPLICATION_STATUSES.includes(
      application.status as (typeof APPLICATION_STATUSES)[number],
    ) &&
    typeof application.appliedDate === "string" &&
    typeof application.type === "string" &&
    APPLICATION_TYPES.includes(
      application.type as (typeof APPLICATION_TYPES)[number],
    ) &&
    typeof application.location === "string" &&
    typeof application.jobUrl === "string" &&
    typeof application.notes === "string" &&
    typeof application.createdAt === "string" &&
    typeof application.updatedAt === "string"
  );
}

export function readApplications(): Application[] {
  let serialized: string | null;

  try {
    serialized = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  } catch {
    throw new Error(
      "Application storage is unavailable. Check your browser settings and try again.",
    );
  }

  if (serialized === null) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error(
      "Saved applications could not be read because the stored data is invalid.",
    );
  }

  if (!Array.isArray(parsed) || !parsed.every(isApplication)) {
    throw new Error(
      "Saved applications could not be read because the stored data has an unexpected format.",
    );
  }

  return parsed;
}

export function writeApplications(applications: Application[]): void {
  try {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(applications));
  } catch {
    throw new Error(
      "Changes could not be saved to this browser. Check available storage and try again.",
    );
  }
}

export function readLegacyApplications(): Application[] | null {
  const applications = readApplications();
  return applications.length > 0 ? applications : null;
}

export function archiveAndRemoveLegacyApplications(applications: Application[]): void {
  const serialized = JSON.stringify(applications);
  try {
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== serialized) {
      throw new Error("Local applications changed during import. Nothing was removed.");
    }
    window.localStorage.setItem(LEGACY_BACKUP_KEY, serialized);
    if (window.localStorage.getItem(LEGACY_BACKUP_KEY) !== serialized) {
      throw new Error("The local backup could not be verified.");
    }
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== serialized) {
      throw new Error("Local applications changed during backup. Nothing was removed.");
    }
  } catch (error) {
    throw new Error(
      `A verified local backup could not be created. Your original applications were kept. ${
        error instanceof Error ? error.message : ""
      }`,
    );
  }

  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      throw new Error("The original local data is still present.");
    }
  } catch (error) {
    try {
      if (window.localStorage.getItem(LEGACY_STORAGE_KEY) === null) {
        window.localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
      }
    } catch {
      throw new Error(
        "Migration cleanup could not be verified. The verified backup is available; check local storage before retrying.",
      );
    }
    throw new Error(
      `Migration cleanup could not be verified. Your original local data was preserved. ${
        error instanceof Error ? error.message : ""
      }`,
    );
  }
}

export function exportLegacyApplications(): void {
  const serialized = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (serialized === null) {
    throw new Error("No saved local applications are available to export.");
  }

  const url = URL.createObjectURL(
    new Blob([serialized], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "placement-tracker-local-applications.json";
  link.click();
  URL.revokeObjectURL(url);
}
