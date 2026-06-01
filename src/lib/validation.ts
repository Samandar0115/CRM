import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const ClockInSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  branchId: z.string().min(1),
  faceScore: z.number().min(0).max(1).optional(),
});

export const ClockOutSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const BranchSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusMeters: z.number().int().positive().max(10_000).default(50),
  allowedIPs: z.array(z.string()).default([]),
  timezone: z.string().default("UTC"),
  regionId: z.string().optional().nullable(),
});

export const ShiftSchema = z.object({
  name: z.string().min(1),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  gracePeriodMinutes: z.number().int().min(0).max(120).default(5),
  isNightShift: z.boolean().default(false),
  overtimeAfterHours: z.number().min(0).max(24).default(8),
});

export const ScheduleSchema = z.object({
  userId: z.string().min(1),
  shiftId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isRestDay: z.boolean().default(false),
});

export const UserCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  role: z.enum(["SUPER_ADMIN", "MANAGER", "EMPLOYEE"]),
  branchId: z.string().optional().nullable(),
  departmentId: z.string().optional().nullable(),
  positionId: z.string().optional().nullable(),
});

export const PayrollGenerateSchema = z.object({
  userId: z.string().min(1),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
