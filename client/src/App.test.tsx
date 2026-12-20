import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

function getAddButton() {
  return screen.getAllByRole("button", { name: /add application/i })[0];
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
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("creates an application and restores it from localStorage after remount", async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);

    await addApplication(user, {
      company: "Northstar Labs",
      role: "Frontend Developer Intern",
    });

    expect(screen.getAllByText("Northstar Labs")).not.toHaveLength(0);
    const totalCard = screen.getByText("Total applications").closest(".summary-card");
    expect(totalCard).not.toBeNull();
    expect(within(totalCard as HTMLElement).getByText("1")).toBeInTheDocument();

    firstRender.unmount();
    render(<App />);

    expect(screen.getAllByText("Northstar Labs")).not.toHaveLength(0);
    expect(screen.getAllByText("Frontend Developer Intern")).not.toHaveLength(0);
  });

  it("edits and deletes an application after confirming deletion", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addApplication(user, {
      company: "Northstar Labs",
      role: "Frontend Developer",
    });

    await user.click(
      screen.getAllByRole("button", {
        name: "Edit Frontend Developer at Northstar Labs",
      })[0],
    );
    const dialog = screen.getByRole("dialog");
    const roleField = within(dialog).getByLabelText(/role or position/i);
    await user.clear(roleField);
    await user.type(roleField, "Senior Frontend Developer");
    await user.click(
      within(dialog).getByRole("button", { name: "Save changes" }),
    );

    expect(screen.getAllByText("Senior Frontend Developer")).not.toHaveLength(0);
    expect(window.confirm).not.toHaveBeenCalled();

    await user.click(
      screen.getAllByRole("button", {
        name: "Delete Senior Frontend Developer at Northstar Labs",
      })[0],
    );

    expect(window.confirm).toHaveBeenCalledOnce();
    expect(screen.getByText("Your tracker is ready")).toBeInTheDocument();
  });

  it("searches applications and filters by status", async () => {
    const user = userEvent.setup();
    render(<App />);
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
      screen.getByRole("searchbox", { name: "Search applications" }),
      "Toronto",
    );
    expect(screen.getAllByText("Northstar Labs")).not.toHaveLength(0);
    expect(screen.queryAllByText("Pinecone Studio")).toHaveLength(0);

    const search = screen.getByRole("searchbox", {
      name: "Search applications",
    });
    await user.clear(search);
    await user.selectOptions(screen.getByLabelText("Status"), "Applied");
    expect(screen.getAllByText("Pinecone Studio")).not.toHaveLength(0);
    expect(screen.queryAllByText("Northstar Labs")).toHaveLength(0);
  });

  it("shows field errors, rejects an invalid URL, and reports storage failures", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(getAddButton());
    const dialog = screen.getByRole("dialog");

    await user.click(
      within(dialog).getByRole("button", { name: "Add application" }),
    );
    expect(
      within(dialog).getByText("Enter a company name."),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Enter a role or position."),
    ).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/company/i), "Northstar");
    await user.type(within(dialog).getByLabelText(/role or position/i), "Engineer");
    await user.type(
      within(dialog).getByLabelText(/job posting url/i),
      "not-a-url",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Add application" }),
    );
    expect(
      within(dialog).getByText(/valid URL starting with http/i),
    ).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText(/job posting url/i));
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    await user.click(
      within(dialog).getByRole("button", { name: "Add application" }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Changes could not be saved to this browser",
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("surfaces invalid saved data instead of treating it as an empty successful load", () => {
    window.localStorage.setItem("placement-tracker:applications:v1", "{");

    render(<App />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "stored data is invalid",
    );
  });
});
