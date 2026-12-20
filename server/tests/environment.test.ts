
import { describe, expect, it } from "vitest";
import { parseEnvironment } from "../src/config/env.js";

describe("server environment validation", () => {
  it("requires a valid MongoDB URI and rejects malformed port values", () => {
    expect(() => parseEnvironment({ PORT: "5000" } as NodeJS.ProcessEnv)).toThrow(
      /MONGODB_URI/,
    );

    expect(() =>
      parseEnvironment({
        MONGODB_URI: "https://not-mongodb.example",
        PORT: "not-a-port",
      } as NodeJS.ProcessEnv),
    ).toThrow(/MONGODB_URI/);
  });

  it("rejects a client URL that is not an origin", () => {
    expect(() =>
      parseEnvironment({
        MONGODB_URI: "mongodb://127.0.0.1:27017/placement-tracker",
        JWT_SECRET: "test-secret-that-is-at-least-32-characters-long",
        CLIENT_ORIGIN: "https://example.com/path",
      } as NodeJS.ProcessEnv),
    ).toThrow(/CLIENT_ORIGIN/);
  });

  it("accepts valid settings and applies safe development defaults", () => {
    expect(
      parseEnvironment({
        MONGODB_URI: "mongodb://127.0.0.1:27017/placement-tracker",
        JWT_SECRET: "test-secret-that-is-at-least-32-characters-long",
      } as NodeJS.ProcessEnv),
    ).toMatchObject({
      MONGODB_URI: "mongodb://127.0.0.1:27017/placement-tracker",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters-long",
      PORT: 5000,
      CLIENT_ORIGIN: "http://localhost:5173",
      NODE_ENV: "development",
    });
  });
});
