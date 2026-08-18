import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .regex(EMAIL_REGEX, "Enter a valid email address.");

const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Full name is required."),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().trim().min(1).optional(),
});

export const registerRescueSchema = z.object({
  name: z.string().trim().min(1, "Full name is required."),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().trim().min(1).optional(),
  teamNumber: z.string().trim().min(1, "Team Number is required."),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
});

export const rescueLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
  teamNumber: z.string().trim().min(1, "Team Number is required."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type RegisterRescueInput = z.infer<typeof registerRescueSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RescueLoginInput = z.infer<typeof rescueLoginSchema>;

const sosLevelSchema = z.enum(["LEVEL_1", "LEVEL_2", "LEVEL_3", "LEVEL_4"]);

export const createSOSSchema = z
  .object({
    level: sosLevelSchema,
    peopleCount: z.number().int().min(1).max(500),
    medicalRequirement: z.boolean(),
    medicalNotes: z.string().trim().min(1).max(1000).optional(),
    evacuationRequired: z.boolean(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    locationAccuracyMeters: z.number().min(0).optional(),
    locationCapturedAt: z.string().datetime().optional(),
  })
  .refine((body) => (body.lat === undefined) === (body.lng === undefined), {
    message: "lat and lng must be provided together, or not at all.",
    path: ["lat"],
  });

export type CreateSOSInputBody = z.infer<typeof createSOSSchema>;

const sosUpdatableStatusSchema = z.enum(["EN_ROUTE", "ON_SCENE", "RESOLVED"]);

export const updateSOSStatusSchema = z.object({
  status: sosUpdatableStatusSchema,
});

export type UpdateSOSStatusInput = z.infer<typeof updateSOSStatusSchema>;
