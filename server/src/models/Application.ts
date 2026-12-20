
import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const APPLICATION_STATUSES = [
  "Wishlist",
  "Applied",
  "Test",
  "Interview",
  "Offer",
  "Rejected",
] as const;

export const APPLICATION_TYPES = [
  "Full-time",
  "Internship",
  "Contract",
  "Other",
] as const;

const timelineEntrySchema = new Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    _id: false,
    versionKey: false,
  },
);

const applicationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    legacyId: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "Applied",
      required: true,
    },
    appliedDate: {
      type: String,
      required: true,
    },
    deadline: {
      type: String,
      default: "",
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
    type: {
      type: String,
      enum: APPLICATION_TYPES,
      default: "Full-time",
      required: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

applicationSchema.index(
  { userId: 1, legacyId: 1 },
  { unique: true, sparse: true },
);

export type ApplicationDocument = InferSchemaType<
  typeof applicationSchema
>;

export const ApplicationModel =
  mongoose.models.Application ??
  mongoose.model("Application", applicationSchema);
