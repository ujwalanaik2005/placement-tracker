import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ApplicationModel } from "../models/Application.js";
import {
  createApplicationSchema,
  updateApplicationSchema,
} from "../schemas/applicationSchema.js";
import { HttpError } from "../middleware/errorHandler.js";

function toApplication(document: mongoose.Document & Record<string, unknown>) {
  const value = document.toObject();
  return {
    id: String(value._id),
    company: value.company,
    role: value.role,
    status: value.status,
    appliedDate: value.appliedDate,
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

export async function listApplications(_request: Request, response: Response) {
  const documents = await ApplicationModel.find().sort({ createdAt: -1, _id: 1 }).exec();
  response.json({ data: documents.map((document) => toApplication(document)) });
}

export async function getApplication(request: Request, response: Response) {
  validateId(request.params.id);
  const document = await ApplicationModel.findById(request.params.id).exec();
  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }
  response.json({ data: toApplication(document) });
}

export async function createApplication(request: Request, response: Response) {
  const values = createApplicationSchema.parse(request.body);
  if (values.legacyId) {
    const existing = await ApplicationModel.findOne({ legacyId: values.legacyId }).exec();
    if (existing) {
      response.status(200).json({ data: toApplication(existing) });
      return;
    }
  }

  try {
    const document = await ApplicationModel.create(values);
    response.status(201).json({ data: toApplication(document) });
  } catch (error) {
    if (
      values.legacyId &&
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      const existing = await ApplicationModel.findOne({ legacyId: values.legacyId }).exec();
      if (existing) {
        response.status(200).json({ data: toApplication(existing) });
        return;
      }
    }
    throw error;
  }
}

export async function updateApplication(request: Request, response: Response) {
  validateId(request.params.id);
  const values = updateApplicationSchema.parse(request.body);
  const document = await ApplicationModel.findByIdAndUpdate(
    request.params.id,
    { $set: values },
    { returnDocument: "after", runValidators: true, strict: "throw" },
  ).exec();
  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }
  response.json({ data: toApplication(document) });
}

export async function deleteApplication(request: Request, response: Response) {
  validateId(request.params.id);
  const document = await ApplicationModel.findByIdAndDelete(request.params.id).exec();
  if (!document) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }
  response.json({ data: { id: String(document._id), deleted: true } });
}
