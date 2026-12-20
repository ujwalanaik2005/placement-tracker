import type {
  Application,
  ApplicationFormValues,
} from "../types/application";

interface ApiError {
  error?: {
    message?: string;
  };
}

interface ApiData<T> {
  data: T;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/applications${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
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

export async function listApplications(): Promise<Application[]> {
  return request<Application[]>("");
}

export async function createApplication(
  values: ApplicationFormValues,
  legacyId?: string,
): Promise<Application> {
  return request<Application>("", {
    method: "POST",
    body: JSON.stringify({ ...values, ...(legacyId ? { legacyId } : {}) }),
  });
}

export async function updateApplication(
  id: string,
  values: ApplicationFormValues,
): Promise<Application> {
  return request<Application>(`/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export async function deleteApplication(id: string): Promise<{ id: string; deleted: boolean }> {
  return request<{ id: string; deleted: boolean }>(`/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
