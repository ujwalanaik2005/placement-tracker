import { Schema, model, models, type InferSchemaType } from "mongoose";

export const APPLICATION_STATUSES = [
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
] as const;

export const APPLICATION_TYPES = [
  "Full-time",
  "Internship",
  "Contract",
  "Other",
] as const;

const applicationSchema = new Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    appliedDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    type: { type: String, enum: APPLICATION_TYPES, required: true },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    jobUrl: { type: String, required: true, maxlength: 2048 },
    notes: { type: String, required: true, maxlength: 1000 },
    legacyId: { type: String, trim: true, maxlength: 128 },
  },
  { timestamps: true, versionKey: false, strict: "throw" },
);

applicationSchema.index({ legacyId: 1 }, { unique: true, sparse: true });

export type ApplicationDocument = InferSchemaType<typeof applicationSchema>;
export const ApplicationModel =
  models.Application ?? model("Application", applicationSchema);
