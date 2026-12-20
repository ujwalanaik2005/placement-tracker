
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { Application } from "./types/application";
import {
  LEGACY_BACKUP_KEY,
  LEGACY_STORAGE_KEY,
} from "./lib/applicationStorage";

function getAddButton() {
  return screen.getAllByRole("button", { name: /add application/i })[0];
}

async function authenticate(
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.click(screen.getByRole("button", { name: "Sign up" }));

  await user.type(screen.getByLabelText("Full name"), "Test User");
  await user.type(
    screen.getByLabelText("Email address"),
    "test@example.com",
  );
  await user.type(screen.getByLabelText("Password"), "password123");

  await user.click(
    screen.getByRole("button", { name: "Create account" }),
  );

  expect(
    await screen.findByRole("heading", { name: "Applications" }),
  ).toBeInTheDocument();
}

async function addApplication(
  user: ReturnType<typeof userEvent.setup>,
  {
    company,
    role,
    status = "Applied",
    location = "Remote",
  }: {
    company: string;
    role: string;
    status?: string;
    location?: string;
  },
) {
  await user.click(getAddButton());

  const dialog = screen.getByRole("dialog");

  await user.type(within(dialog).getByLabelText(/company/i), company);
  await user.type(within(dialog).getByLabelText(/role or position/i), role);
  await user.selectOptions(within(dialog).getByLabelText("Status"), status);
  await user.type(within(dialog).getByLabelText(/location/i), location);

  await user.click(
    within(dialog).getByRole("button", { name: "Add application" }),
  );
}

describe("Placement Tracker application dashboard", () => {
  let serverApplications: Application[];
  let failNextWrite: boolean;
  let failOnPostNumber: number | null;
  let failGet: boolean;
  let postCount: number;
  let nextId: number;

  beforeEach(() => {
    window.localStorage.clear();

    serverApplications = [];
    failNextWrite = false;
    failOnPostNumber = null;
    failGet = false;
    postCount = 0;
    nextId = 1;

    vi.spyOn(window, "confirm").mockReturnValue(true);

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        const method = init?.method ?? "GET";
        const path = String(_input);
        const segments = path.split("/");
        const id = segments[segments.length - 1];

        // Authentication endpoint
        if (path.includes("/api/auth/signup") || path.includes("/api/auth/login")) {
          return Response.json({
            data: {
              user: {
                id: "test-user",
                name: "Test User",
                email: "test@example.com",
              },
              token: "test-auth-token",
            },
          });
        }

        // Read applications
        if (method === "GET") {
          if (failGet) {
            return Response.json(
              {
                error: {
                  code: "INTERNAL_ERROR",
                  message: "Could not reach the server. Check your connection and try again.",
                },
              },
              { status: 500 },
            );
          }

          return Response.json({ data: serverApplications });
        }

        if (failNextWrite) {
          failNextWrite = false;

          return Response.json(
            {
              error: {
                code: "INTERNAL_ERROR",
                message: "Server is unavailable.",
              },
            },
            { status: 500 },
          );
        }

        if (method === "POST") {
          postCount += 1;

          if (failOnPostNumber === postCount) {
            failOnPostNumber = null;

            return Response.json(
              {
                error: {
                  code: "INTERNAL_ERROR",
                  message: "Server is unavailable.",
                },
              },
              { status: 500 },
            );
          }

          const values = JSON.parse(String(init?.body)) as Omit<
            Application,
            "id" | "createdAt" | "updatedAt" | "timeline"
          > & { legacyId?: string };

          const legacyId = values.legacyId;

          const existing = legacyId
            ? serverApplications.find(
                (application) =>
                  (application as Application & { legacyId?: string })
                    .legacyId === legacyId,
              )
            : undefined;

          if (existing) {
            return Response.json({ data: existing });
          }

          const now = new Date().toISOString();

          const application: Application = {
            ...values,
            id: `application-${nextId++}`,
            deadline: values.deadline ?? "",
            timeline: [
              {
                status: values.status,
                date: now,
              },
            ],
            createdAt: now,
            updatedAt: now,
          };

          serverApplications = [application, ...serverApplications];

          return Response.json(
            { data: application },
            { status: 201 },
          );
        }

        const index = serverApplications.findIndex(
          (application) => application.id === id,
        );

        if (method === "PUT" && index >= 0) {
          const values = JSON.parse(String(init?.body)) as Omit<
            Application,
            "id" | "createdAt" | "updatedAt" | "timeline"
          >;

          const previous = serverApplications[index];
          const now = new Date().toISOString();

          const timeline =
            previous.status !== values.status
              ? [
                  ...previous.timeline,
                  {
                    status: values.status,
                    date: now,
                  },
                ]
              : previous.timeline;

          serverApplications[index] = {
            ...previous,
            ...values,
            timeline,
            updatedAt: now,
          };

          return Response.json({
            data: serverApplications[index],
          });
        }

        if (method === "DELETE" && index >= 0) {
          serverApplications = serverApplications.filter(
            (application) => application.id !== id,
          );

          return Response.json({
            data: { id, deleted: true },
          });
        }

        return Response.json(
          {
            error: {
              code: "NOT_FOUND",
              message: "Application not found.",
            },
          },
          { status: 404 },
        );
      }),
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("creates and reloads an application from the API", async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);

    await authenticate(user);

    await addApplication(user, {
      company: "Northstar Labs",
      role: "Frontend Developer Intern",
    });

    expect(
      await screen.findAllByText("Northstar Labs"),
    ).not.toHaveLength(0);

    const totalCard = screen
      .getByText("Total applications")
      .closest(".summary-card");

    expect(totalCard).not.toBeNull();

    expect(
      within(totalCard as HTMLElement).getByText("1"),
    ).toBeInTheDocument();

    firstRender.unmount();

    render(<App />);

    expect(
      await screen.findAllByText("Northstar Labs"),
    ).not.toHaveLength(0);

    expect(
      screen.getAllByText("Frontend Developer Intern"),
    ).not.toHaveLength(0);
  });

  it("edits and deletes an application after confirming deletion", async () => {
    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await addApplication(user, {
      company: "Northstar Labs",
      role: "Frontend Developer",
    });

    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Edit Frontend Developer at Northstar Labs",
        })
      )[0],
    );

    const dialog = screen.getByRole("dialog");
    const roleField = within(dialog).getByLabelText(/role or position/i);

    await user.clear(roleField);
    await user.type(roleField, "Senior Frontend Developer");

    await user.click(
      within(dialog).getByRole("button", {
        name: "Save changes",
      }),
    );

    expect(
      await screen.findAllByText("Senior Frontend Developer"),
    ).not.toHaveLength(0);

    expect(window.confirm).not.toHaveBeenCalled();

    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Delete Senior Frontend Developer at Northstar Labs",
        })
      )[0],
    );

    expect(window.confirm).toHaveBeenCalledOnce();

    expect(
      await screen.findByText("Your tracker is ready"),
    ).toBeInTheDocument();
  });

  it("searches applications and filters by status", async () => {
    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await addApplication(user, {
      company: "Northstar Labs",
      role: "Frontend Developer",
      status: "Interview",
      location: "Toronto",
    });

    await addApplication(user, {
      company: "Pinecone Studio",
      role: "Product Designer",
      status: "Applied",
      location: "Remote",
    });

    await user.type(
      screen.getByRole("searchbox", {
        name: "Search applications",
      }),
      "Toronto",
    );

    expect(screen.getAllByText("Northstar Labs")).not.toHaveLength(0);
    expect(screen.queryAllByText("Pinecone Studio")).toHaveLength(0);

    const search = screen.getByRole("searchbox", {
      name: "Search applications",
    });

    await user.clear(search);

    await user.selectOptions(
      screen.getByLabelText("Status"),
      "Applied",
    );

    expect(screen.getAllByText("Pinecone Studio")).not.toHaveLength(0);
    expect(screen.queryAllByText("Northstar Labs")).toHaveLength(0);
  });

  it("validates fields and preserves the form when the API rejects a save", async () => {
    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await user.click(getAddButton());

    const dialog = screen.getByRole("dialog");

    await user.click(
      within(dialog).getByRole("button", {
        name: "Add application",
      }),
    );

    expect(
      within(dialog).getByText("Enter a company name."),
    ).toBeInTheDocument();

    expect(
      within(dialog).getByText("Enter a role or position."),
    ).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText(/company/i),
      "Northstar",
    );

    await user.type(
      within(dialog).getByLabelText(/role or position/i),
      "Engineer",
    );

    await user.type(
      within(dialog).getByLabelText(/job posting url/i),
      "not-a-url",
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Add application",
      }),
    );

    expect(
      within(dialog).getByText(/valid URL starting with http/i),
    ).toBeInTheDocument();

    await user.clear(
      within(dialog).getByLabelText(/job posting url/i),
    );

    failNextWrite = true;

    await user.click(
      within(dialog).getByRole("button", {
        name: "Add application",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is unavailable.",
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(serverApplications).toHaveLength(0);
  });

  it("reports initial API loading failures", async () => {
    failGet = true;

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not reach the server",
    );
  });

  it("requires confirmation and backs up local records only after verified import", async () => {
    const records = [
      makeLegacyApplication("local-1", "Northstar Labs"),
      makeLegacyApplication("local-2", "Pinecone Studio"),
    ];

    window.localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify(records),
    );

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    expect(
      await screen.findByText(/2 saved applications on this device/),
    ).toBeInTheDocument();

    expect(
      vi.mocked(fetch).mock.calls.filter(
  ([url, init]) =>
    init?.method === "POST" &&
    String(url).includes("/api/applications"),
),
    ).toHaveLength(0);

    await user.click(
      screen.getByRole("button", {
        name: "Review and import",
      }),
    );

    expect(window.confirm).toHaveBeenCalledOnce();

    expect(
      await screen.findByText(/imported and backed up/),
    ).toBeInTheDocument();

    expect(serverApplications).toHaveLength(2);

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBeNull();

    expect(
      JSON.parse(
        window.localStorage.getItem(LEGACY_BACKUP_KEY) ?? "null",
      ),
    ).toEqual(records);
  });

  it("preserves local data after a partial import and safely retries idempotently", async () => {
    const records = [
      makeLegacyApplication("local-1", "Northstar Labs"),
      makeLegacyApplication("local-2", "Pinecone Studio"),
    ];

    window.localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify(records),
    );

    failOnPostNumber = 2;

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await user.click(
      await screen.findByRole("button", {
        name: "Review and import",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is unavailable.",
    );

    expect(serverApplications).toHaveLength(1);

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBe(JSON.stringify(records));

    expect(
      window.localStorage.getItem(LEGACY_BACKUP_KEY),
    ).toBeNull();

    await user.click(
      screen.getByRole("button", {
        name: "Review and import",
      }),
    );

    expect(
      await screen.findByText(/imported and backed up/),
    ).toBeInTheDocument();

    expect(serverApplications).toHaveLength(2);

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBeNull();
  });

  it("preserves the original local data when the backup cannot be written", async () => {
    const records = [
      makeLegacyApplication("local-1", "Northstar Labs"),
    ];

    window.localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify(records),
    );

    const originalSetItem =
      window.localStorage.setItem.bind(window.localStorage);

    vi.spyOn(window.localStorage, "setItem").mockImplementation(
      (key, value) => {
        if (key === LEGACY_BACKUP_KEY) {
          throw new DOMException("Quota exceeded");
        }

        originalSetItem(key, value);
      },
    );

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await user.click(
      await screen.findByRole("button", {
        name: "Review and import",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your original applications were kept",
    );

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBe(JSON.stringify(records));

    expect(
      window.localStorage.getItem(LEGACY_BACKUP_KEY),
    ).toBeNull();
  });

  it("does not import or alter local data when the user declines confirmation", async () => {
    const records = [
      makeLegacyApplication("local-1", "Northstar Labs"),
    ];

    window.localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify(records),
    );

    vi.mocked(window.confirm).mockReturnValue(false);

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    await user.click(
      await screen.findByRole("button", {
        name: "Review and import",
      }),
    );

    expect(
      vi.mocked(fetch).mock.calls.filter(
  ([url, init]) =>
    init?.method === "POST" &&
    String(url).includes("/api/applications"),
),
    ).toHaveLength(0);

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBe(JSON.stringify(records));

    expect(
      window.localStorage.getItem(LEGACY_BACKUP_KEY),
    ).toBeNull();
  });

  it("shows a local export path instead of discarding malformed saved data", async () => {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, "{");

    const user = userEvent.setup();
    render(<App />);

    await authenticate(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "stored data is invalid",
    );

    expect(
      screen.getByRole("button", {
        name: "Export local data",
      }),
    ).toBeInTheDocument();

    expect(
      window.localStorage.getItem(LEGACY_STORAGE_KEY),
    ).toBe("{");
  });
});

function makeLegacyApplication(
  id: string,
  company: string,
): Application {
  const now = "2026-12-20T00:00:00.000Z";

  return {
    id,
    company,
    role: "Software Engineer",
    status: "Applied",
    appliedDate: "2026-12-20",
    deadline: "",
    timeline: [
      {
        status: "Applied",
        date: now,
      },
    ],
    type: "Full-time",
    location: "Remote",
    jobUrl: "",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}
