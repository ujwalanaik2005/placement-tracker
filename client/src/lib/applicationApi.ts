
import type {
  Application,
  ApplicationFormValues,
} from "../types/application";

const TOKEN_KEY = "placement-tracker-token";
const API_BASE = "/api";

interface ApiError {
  error?: {
    message?: string;
  };
}

interface ApiData<T> {
  data: T;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearAuthToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest<T>(
  path: string,
  init?: RequestInit,
  requiresAuth = true,
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");

  if (requiresAuth) {
    const token = getAuthToken();

    if (!token) {
      throw new Error("Please log in to continue.");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new Error(
      "Could not reach the server. Check your connection and try again.",
    );
  }

  let payload: ApiData<T> | ApiError;

  try {
    payload = (await response.json()) as ApiData<T> | ApiError;
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok) {
    const message = (payload as ApiError).error?.message;
    throw new Error(message || `The request failed (${response.status}).`);
  }

  if (!("data" in payload)) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload.data;
}

async function authenticate(
  action: "signup" | "login",
  values: Record<string, string>,
): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>(
    `/auth/${action}`,
    {
      method: "POST",
      body: JSON.stringify(values),
    },
    false,
  );

  saveToken(result.token);
  return result;
}

export function signup(values: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return authenticate("signup", values);
}

export function login(values: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return authenticate("login", values);
}

export async function listApplications(): Promise<Application[]> {
  return apiRequest<Application[]>("/applications");
}

export async function createApplication(
  values: ApplicationFormValues,
  legacyId?: string,
): Promise<Application> {
  return apiRequest<Application>("/applications", {
    method: "POST",
    body: JSON.stringify({
      ...values,
      ...(legacyId ? { legacyId } : {}),
    }),
  });
}

export async function updateApplication(
  id: string,
  values: ApplicationFormValues,
): Promise<Application> {
  return apiRequest<Application>(
    `/applications/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(values),
    },
  );
}

export async function deleteApplication(
  id: string,
): Promise<{ id: string; deleted: boolean }> {
  return apiRequest<{ id: string; deleted: boolean }>(
    `/applications/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}
