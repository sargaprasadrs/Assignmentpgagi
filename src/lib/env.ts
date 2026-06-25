import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  OPENAI_API_KEY: z.string().optional(),
  AUTH_SECRET: z.string().default("dev-secret-change-in-production"),
  AUTH_GITHUB_ID: z.string().optional(),
  AUTH_GITHUB_SECRET: z.string().optional(),
});

let validatedEnv: z.infer<typeof envSchema> | null = null;

export function getEnv(): z.infer<typeof envSchema> {
  if (validatedEnv) return validatedEnv;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error("Invalid environment variables:");
    const flat = result.error.flatten();
    for (const [key, errors] of Object.entries(flat.fieldErrors)) {
      for (const err of errors) {
        console.error(`  ${key}: ${err}`);
      }
    }
    for (const err of flat.formErrors) {
      console.error(`  ${err}`);
    }
    process.exit(1);
  }

  validatedEnv = result.data;
  return validatedEnv;
}
