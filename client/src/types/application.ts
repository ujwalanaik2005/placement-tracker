export const APPLICATION_STATUSES = [
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_TYPES = [
  "Full-time",
  "Internship",
  "Contract",
  "Other",
] as const;

export type ApplicationType = (typeof APPLICATION_TYPES)[number];

export interface Application {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  appliedDate: string;
  type: ApplicationType;
  location: string;
  jobUrl: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationFormValues = Omit<
  Application,
  "id" | "createdAt" | "updatedAt"
>;
