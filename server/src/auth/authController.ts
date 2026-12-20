
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { UserModel } from "./userModel.js";
import { signupSchema, loginSchema } from "./authSchemas.js";
import { createAuthToken } from "./token.js";
import { HttpError } from "../middleware/errorHandler.js";

export async function signup(request: Request, response: Response) {
  const values = signupSchema.parse(request.body);

  const existingUser = await UserModel.findOne({
    email: values.email,
  }).exec();

  if (existingUser) {
    throw new HttpError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "An account with this email already exists.",
    );
  }

  const passwordHash = await bcrypt.hash(values.password, 12);

  try {
    const user = await UserModel.create({
      name: values.name,
      email: values.email,
      passwordHash,
    });

    const token = createAuthToken(String(user._id));

    response.status(201).json({
      data: {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
        },
        token,
      },
    });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw new HttpError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this email already exists.",
      );
    }

    throw error;
  }
}

export async function login(request: Request, response: Response) {
  const values = loginSchema.parse(request.body);

  const user = await UserModel.findOne({
    email: values.email,
  })
    .select("+passwordHash")
    .exec();

  if (!user) {
    throw new HttpError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }

  const passwordMatches = await bcrypt.compare(
    values.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new HttpError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }

  const token = createAuthToken(String(user._id));

  response.json({
    data: {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
      token,
    },
  });
}
