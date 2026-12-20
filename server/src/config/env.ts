import "dotenv/config";
import { z } from "zod";

const environmentSchema = z.object({
  MONGODB_URI: z
    .string()
    .min(1)
    .refine((value) => {
      try {
        const uri = new URL(value);
        return (
          (uri.protocol === "mongodb:" || uri.protocol === "mongodb+srv:") &&
          Boolean(uri.hostname)
        );
      } catch {
        return false;
      }
    }, "Must be a valid MongoDB connection URI"),

  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  CLIENT_ORIGIN: z
    .string()
    .url()
    .refine(
      (value) => new URL(value).origin === value,
      "Must be an origin without a path",
    )
    .default("http://localhost:5173"),

  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Environment = z.infer<typeof environmentSchema>;

export function parseEnvironment(
  values: NodeJS.ProcessEnv = process.env,
): Environment {
  const result = environmentSchema.safeParse(values);

  if (!result.success) {
    const fields = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid server environment configuration: ${fields}`);
  }

  return result.data;
}