import { describe, expect, it } from "vitest";

describe("isolated MongoDB test setup", () => {
  it("provides a local in-memory database without requiring credentials", () => {
    expect(process.env.MONGODB_URI).toMatch(/^mongodb:\/\/127\.0\.0\.1:/);
    expect(process.env.NODE_ENV).toBe("test");
  });
});
