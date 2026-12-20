
import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ApplicationModel } from "../models/Application.js";
import {
  createApplicationSchema,
  updateApplicationSchema,
} from "../schemas/applicationSchema.js";
import { HttpError } from "../middleware/errorHandler.js";

function getUserId(request: Request): string {
  if (!request.userId) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication is required.");
  }

  return request.userId;
}

function toApplication(document: mongoose.Document & Record<string, unknown>) {
  const value = document.toObject();

  return {
    id: String(value._id),
    company: value.company,
    role: value.role,
    status: value.status,
    appliedDate: value.appliedDate,
    deadline: value.deadline ?? "",
    timeline: value.timeline ?? [],
    type: value.type,
    location: value.location,
    jobUrl: value.jobUrl,
    notes: value.notes,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

function validateId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "INVALID_ID", "The application ID is invalid.");
  }
}

export async function listApplications(request: Request, response: Response) {
  const userId = getUserId(request);

  const documents = await ApplicationModel.find({ userId })
    .sort({ createdAt: -1, _id: 1 })
    .exec();

  response.json({
    data: documents.map((document) => toApplication(document)),
  });
}

export async function getApplication(request: Request, response: Response) {
  const userId = getUserId(request);
  validateId(request.params.id);

  const document = await ApplicationModel.findOne({
    _id: request.params.id,
    userId,
  }).exec();

  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  response.json({ data: toApplication(document) });
}

export async function createApplication(request: Request, response: Response) {
  const userId = getUserId(request);
  const values = createApplicationSchema.parse(request.body);

  if (values.legacyId) {
    const existing = await ApplicationModel.findOne({
      userId,
      legacyId: values.legacyId,
    }).exec();

    if (existing) {
      response.status(200).json({ data: toApplication(existing) });
      return;
    }
  }

  const document = await ApplicationModel.create({
    ...values,
    userId,
    timeline: [
      {
        status: values.status,
        date: new Date(),
      },
    ],
  });

  response.status(201).json({ data: toApplication(document) });
}

export async function updateApplication(request: Request, response: Response) {
  const userId = getUserId(request);
  validateId(request.params.id);

  const values = updateApplicationSchema.parse(request.body);

  const document = await ApplicationModel.findOne({
    _id: request.params.id,
    userId,
  }).exec();

  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  if (document.status !== values.status) {
    document.timeline.push({
      status: values.status,
      date: new Date(),
    });
  }

  document.set(values);
  await document.save();

  response.json({ data: toApplication(document) });
}

export async function deleteApplication(request: Request, response: Response) {
  const userId = getUserId(request);
  validateId(request.params.id);

  const document = await ApplicationModel.findOneAndDelete({
    _id: request.params.id,
    userId,
  }).exec();

  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  response.json({ data: { id: String(document._id), deleted: true } });
}
