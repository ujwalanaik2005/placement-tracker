import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  type Application,
} from "../types/application";

const STORAGE_KEY = "placement-tracker:applications:v1";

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
    serialized = window.localStorage.getItem(STORAGE_KEY);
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch {
    throw new Error(
      "Changes could not be saved to this browser. Check available storage and try again.",
    );
  }
}
