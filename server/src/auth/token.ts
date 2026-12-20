
import jwt from "jsonwebtoken";
import { parseEnvironment } from "../config/env.js";

const JWT_EXPIRES_IN = "1d";

export interface AuthTokenPayload {
  userId: string;
}

export function createAuthToken(userId: string): string {
  const { JWT_SECRET } = parseEnvironment();

  return jwt.sign({ userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: "placement-tracker-api",
    audience: "placement-tracker-client",
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const { JWT_SECRET } = parseEnvironment();

  const payload = jwt.verify(token, JWT_SECRET, {
    issuer: "placement-tracker-api",
    audience: "placement-tracker-client",
  });

  if (
    typeof payload === "string" ||
    typeof payload.userId !== "string" ||
    !payload.userId
  ) {
    throw new Error("Invalid authentication token.");
  }

  return { userId: payload.userId };
}
