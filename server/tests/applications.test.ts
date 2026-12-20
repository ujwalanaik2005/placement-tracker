
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { ApplicationModel } from "../src/models/Application.js";
import { UserModel } from "../src/auth/userModel.js";

const app = createApp({ CLIENT_ORIGIN: "http://localhost:5173" });

const validApplication = {
  company: "Northstar Labs",
  role: "Frontend Developer",
  status: "Applied",
  appliedDate: "2026-12-20",
  deadline: "",
  type: "Full-time",
  location: "Remote",
  jobUrl: "https://example.com/jobs/1",
  notes: "Follow up next week",
};

let token = "";
let userId = "";

describe("application REST API", () => {
  beforeEach(async () => {
    await ApplicationModel.deleteMany({});
    await UserModel.deleteMany({});

    const signup = await request(app)
      .post("/api/auth/signup")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "test-password-123",
      })
      .expect(201);

    token = signup.body.data.token;
    userId = signup.body.data.user.id;
  });

  it("creates, lists, reads, updates, and deletes an application", async () => {
    const created = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send(validApplication)
      .expect(201);

    const id = created.body.data.id as string;

    expect(created.body.data.company).toBe("Northstar Labs");
    expect(created.body.data).not.toHaveProperty("_id");

    await request(app)
      .get("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => expect(body.data).toHaveLength(1));

    await request(app)
      .get(`/api/applications/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => expect(body.data.id).toBe(id));

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ...validApplication, status: "Interview" })
      .expect(200);

    expect(updated.body.data.status).toBe("Interview");

    await request(app)
      .delete(`/api/applications/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => expect(body.data).toEqual({ id, deleted: true }));

    await request(app)
      .get(`/api/applications/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(404)
      .expect(({ body }) => expect(body.error.code).toBe("APPLICATION_NOT_FOUND"));
  });

  it("rejects requests without authentication", async () => {
    const response = await request(app)
      .get("/api/applications")
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects invalid values and unexpected properties", async () => {
    const response = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...validApplication, status: "Pending", unexpected: true })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.message).toBe("Request validation failed.");
    expect(response.body.error.details).toEqual(expect.any(Array));
  });

  it("rejects request bodies above the configured size limit", async () => {
    const response = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...validApplication, notes: "x".repeat(40_000) })
      .expect(413);

    expect(response.body.error.code).toBe("REQUEST_TOO_LARGE");
  });

  it("distinguishes malformed IDs, missing applications, and missing routes", async () => {
    await request(app)
      .get("/api/applications/not-an-object-id")
      .set("Authorization", `Bearer ${token}`)
      .expect(400)
      .expect(({ body }) => expect(body.error.code).toBe("INVALID_ID"));

    await request(app)
      .get("/api/applications/507f1f77bcf86cd799439011")
      .set("Authorization", `Bearer ${token}`)
      .expect(404)
      .expect(({ body }) => expect(body.error.code).toBe("APPLICATION_NOT_FOUND"));

    await request(app)
      .get("/api/unknown")
      .expect(404)
      .expect(({ body }) => expect(body.error.code).toBe("NOT_FOUND"));
  });

  it("allows only the configured CORS origin", async () => {
    const allowed = await request(app)
      .get("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .set("Origin", "http://localhost:5173")
      .expect(200);

    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );

    const denied = await request(app)
      .get("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .set("Origin", "https://untrusted.example")
      .expect(200);

    expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("resolves repeated migration IDs for the same user", async () => {
    const first = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...validApplication, legacyId: "old-browser-id" })
      .expect(201);

    const retry = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...validApplication,
        company: "Changed on retry",
        legacyId: "old-browser-id",
      })
      .expect(200);

    expect(retry.body.data.id).toBe(first.body.data.id);
    expect(retry.body.data.company).toBe("Northstar Labs");

    expect(
      await ApplicationModel.countDocuments({
        userId,
        legacyId: "old-browser-id",
      }),
    ).toBe(1);
  });

  it("does not allow one user to access another user's application", async () => {
    const created = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send(validApplication)
      .expect(201);

    const secondSignup = await request(app)
      .post("/api/auth/signup")
      .send({
        name: "Another User",
        email: "another@example.com",
        password: "another-password-123",
      })
      .expect(201);

    const anotherToken = secondSignup.body.data.token;
    const applicationId = created.body.data.id;

    await request(app)
      .get(`/api/applications/${applicationId}`)
      .set("Authorization", `Bearer ${anotherToken}`)
      .expect(404);

    await request(app)
      .delete(`/api/applications/${applicationId}`)
      .set("Authorization", `Bearer ${anotherToken}`)
      .expect(404);
  });
});
