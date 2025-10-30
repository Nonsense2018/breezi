import { z } from "zod";

// User Profile Schema (Firestore: users/{uid})
export const userProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(1, "Display name is required"),
  email: z.string().email(),
  defaultLocation: z.object({
    city: z.string(),
    zip: z.string().optional(),
    lat: z.number(),
    lng: z.number(),
  }).optional(),
  thresholdAqi: z.number().min(0).max(500).default(100),
  units: z.enum(["F", "C"]).default("F"),
  darkMode: z.boolean().default(false),
  a11yTextScale: z.number().min(0.8).max(1.5).default(1.0),
  fcmToken: z.string().optional(),
  createdAt: z.date().optional(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;

export const insertUserProfileSchema = userProfileSchema.omit({ 
  uid: true, 
  createdAt: true 
}).partial({
  defaultLocation: true,
  thresholdAqi: true,
  units: true,
  darkMode: true,
  a11yTextScale: true,
});

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;

// Symptom Log Entry Schema (Firestore: logs/{uid}/entries/{entryId})
export const logEntrySchema = z.object({
  id: z.string(),
  timestamp: z.date(),
  severity: z.enum(["none", "mild", "moderate", "severe"]),
  symptoms: z.array(z.enum(["cough", "wheeze", "tightness", "shortness"])),
  inhalerUsed: z.boolean(),
  puffs: z.number().min(0).max(20).optional(),
  triggers: z.array(z.enum(["exercise", "smoke", "pollen", "cold", "dust", "pet"])),
  note: z.string().max(500).optional(),
  aqi: z.number().min(0).max(500).optional(),
  pollutant: z.string().optional(),
  pollenIndex: z.number().min(0).max(12).optional(),
  city: z.string().optional(),
  zip: z.string().optional(),
});

export type LogEntry = z.infer<typeof logEntrySchema>;

export const insertLogEntrySchema = logEntrySchema.omit({ id: true });

export type InsertLogEntry = z.infer<typeof insertLogEntrySchema>;

// Alert Rule Schema (Firestore: alerts/{uid}/rules/{ruleId})
export const alertRuleSchema = z.object({
  id: z.string(),
  threshold: z.number().min(50).max(200),
  categories: z.array(z.enum(["pm25", "ozone", "pm10"])),
  locations: z.array(z.object({
    city: z.string(),
    zip: z.string().optional(),
  })),
  schedule: z.enum(["morning", "evening", "both"]),
  enabled: z.boolean(),
  forecastLeadDays: z.number().min(0).max(1).default(0),
});

export type AlertRule = z.infer<typeof alertRuleSchema>;

export const insertAlertRuleSchema = alertRuleSchema.omit({ id: true });

export type InsertAlertRule = z.infer<typeof insertAlertRuleSchema>;

// AQI Reading Schema (from AirNow API)
export const aqiReadingSchema = z.object({
  aqi: z.number(),
  category: z.string(), // Good, Moderate, Unhealthy for Sensitive Groups, etc.
  pollutant: z.string(), // PM2.5, Ozone, etc.
  city: z.string(),
  lat: z.number(),
  lng: z.number(),
  observedAt: z.date(),
  reportingArea: z.string().optional(),
  stateCode: z.string().optional(),
  parameter: z.string().optional(),
});

export type AqiReading = z.infer<typeof aqiReadingSchema>;

// AQI Forecast Schema
export const aqiForecastSchema = z.object({
  date: z.date(),
  aqi: z.number(),
  category: z.string(),
  pollutant: z.string(),
});

export type AqiForecast = z.infer<typeof aqiForecastSchema>;

// Pollen Reading Schema (placeholder for future integration)
export const pollenReadingSchema = z.object({
  index: z.number().min(0).max(12),
  level: z.enum(["low", "moderate", "high", "very_high"]),
  topAllergens: z.array(z.string()),
  observedAt: z.date(),
});

export type PollenReading = z.infer<typeof pollenReadingSchema>;

// Auth Schemas
export const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  displayName: z.string().min(1, "Name is required"),
});

export type SignUpData = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignInData = z.infer<typeof signInSchema>;

// EPA AQI Category definitions
export const AQI_CATEGORIES = {
  good: { min: 0, max: 50, label: "Good", color: "#00e400" },
  moderate: { min: 51, max: 100, label: "Moderate", color: "#ffff00" },
  unhealthySensitive: { min: 101, max: 150, label: "Unhealthy for Sensitive Groups", color: "#ff7e00" },
  unhealthy: { min: 151, max: 200, label: "Unhealthy", color: "#ff0000" },
  veryUnhealthy: { min: 201, max: 300, label: "Very Unhealthy", color: "#8f3f97" },
  hazardous: { min: 301, max: 500, label: "Hazardous", color: "#7e0023" },
} as const;

export function getAqiCategory(aqi: number) {
  if (aqi <= 50) return AQI_CATEGORIES.good;
  if (aqi <= 100) return AQI_CATEGORIES.moderate;
  if (aqi <= 150) return AQI_CATEGORIES.unhealthySensitive;
  if (aqi <= 200) return AQI_CATEGORIES.unhealthy;
  if (aqi <= 300) return AQI_CATEGORIES.veryUnhealthy;
  return AQI_CATEGORIES.hazardous;
}

// Location Schema
export const locationSchema = z.object({
  city: z.string(),
  zip: z.string().optional(),
  lat: z.number(),
  lng: z.number(),
  state: z.string().optional(),
});

export type Location = z.infer<typeof locationSchema>;
