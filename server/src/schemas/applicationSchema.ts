
import { z } from "zod";
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
} from "../models/Application.js";

const jobUrlSchema = z
  .string()
  .max(2048)
  .refine((value) => {
    if (value === "") return true;

    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Job URL must use HTTP or HTTPS");

const optionalDateSchema = z
  .string()
  .refine(
    (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "Deadline must be a valid date",
  );

export const applicationFieldsSchema = z.object({
  company: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(120),
  status: z.enum(APPLICATION_STATUSES),
  appliedDate: z.iso.date(),
  deadline: optionalDateSchema,
  type: z.enum(APPLICATION_TYPES),
  location: z.string().trim().max(100),
  jobUrl: jobUrlSchema,
  notes: z.string().max(1000),
});

export const createApplicationSchema = applicationFieldsSchema
  .extend({
    legacyId: z.string().trim().min(1).max(128).optional(),
  })
  .strict();

export const updateApplicationSchema =
  applicationFieldsSchema.strict();
