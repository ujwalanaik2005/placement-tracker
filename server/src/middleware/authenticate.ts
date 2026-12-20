
import type { RequestHandler } from "express";
import mongoose from "mongoose";
import { verifyAuthToken } from "../auth/token.js";
import { HttpError } from "./errorHandler.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const authenticate: RequestHandler = (request, _response, next) => {
  try {
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new HttpError(
        401,
        "UNAUTHORIZED",
        "Authentication is required.",
      );
    }

    const token = authorization.slice("Bearer ".length).trim();

    if (!token) {
      throw new HttpError(
        401,
        "UNAUTHORIZED",
        "Authentication token is missing.",
      );
    }

    const payload = verifyAuthToken(token);

    if (!mongoose.isValidObjectId(payload.userId)) {
      throw new HttpError(
        401,
        "INVALID_TOKEN",
        "Authentication token is invalid.",
      );
    }

    request.userId = payload.userId;
    next();
  } catch (error) {
    if (error instanceof HttpError) {
      next(error);
      return;
    }

    next(
      new HttpError(
        401,
        "INVALID_TOKEN",
        "Authentication token is invalid or expired.",
      ),
    );
  }
};
