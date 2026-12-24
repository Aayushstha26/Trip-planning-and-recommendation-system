import { z } from "zod";

export const ITEM_CATEGORIES = [
  "TRAVEL",
  "TREK",
  "SIGHTSEEING",
  "FOOD",
  "REST",
  "STAY",
  "OTHER",
];

const uuidSchema = z.string().uuid("Must be a valid UUID");
const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "startTime must be in HH:MM 24-hour format");

export const groupIdParamSchema = z.object({
  id: uuidSchema,
});

export const itemParamsSchema = z.object({
  id: uuidSchema,
  itemId: uuidSchema,
});

export const generateItinerarySchema = z
  .object({
    days: z.coerce.number().int().min(1).max(30).optional(),
    pace: z.enum(["RELAXED", "BALANCED", "PACKED"]).default("BALANCED"),
    notes: z.string().trim().max(500).optional(),
    includeRoutePlan: z.boolean().default(true),
  })
  .default({ pace: "BALANCED", includeRoutePlan: true });

export const updateItineraryItemSchema = z
  .object({
    startTime: timeSchema.optional().nullable(),
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(1000).optional().nullable(),
    category: z.enum(ITEM_CATEGORIES).optional(),
    durationMin: z.coerce.number().int().min(0).max(1440).optional().nullable(),
    estimatedCost: z.coerce.number().int().min(0).max(1000000).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    "At least one field must be provided for update"
  );

// Validates the JSON object returned by Gemini before writing to PostgreSQL
const aiItineraryItemSchema = z.object({
  order: z.coerce.number().int().min(1).optional(),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional()
    .nullable(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).optional().nullable(),
  category: z.enum(ITEM_CATEGORIES).default("OTHER"),
  durationMin: z.coerce.number().int().min(0).max(1440).optional().nullable(),
  estimatedCost: z.coerce.number().min(0).max(1000000).transform(Math.round).default(0),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
});

const aiItineraryDaySchema = z.object({
  dayNumber: z.coerce.number().int().min(1),
  title: z.string().trim().min(1).max(200),
  summary: z.string().trim().max(600).optional().nullable(),
  items: z.array(aiItineraryItemSchema).min(1).max(20),
});

export const buildAiItinerarySchema = (expectedDays) =>
  z.object({
    estimatedCostPerPerson: z.coerce
      .number()
      .min(0)
      .max(10000000)
      .transform(Math.round)
      .optional()
      .nullable(),
    tips: z.array(z.string().trim().min(1).max(400)).max(15).default([]),
    days: z
      .array(aiItineraryDaySchema)
      .length(expectedDays, `Expected exactly ${expectedDays} day(s)`),
  });

