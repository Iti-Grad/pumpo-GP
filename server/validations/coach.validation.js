import { z } from "zod";

export const createCustomerSchema = z.object({
    body: z.object({
        email: z.string().email(),
        fullName: z.string().min(2),
        planType: z.enum(["FREE", "STRENGTH ONLY", "ELITE PERFORMANCE", "FAT LOSS PRO", "MAINTENANCE"]).optional(),
        age: z.number().min(10).max(100).optional(),
        gender: z.enum(["Male", "Female", "Other"]).optional(),
        goals: z.string().optional(),
    }),
});

export const linkCustomerSchema = z.object({
    body: z.object({
        email: z.string().email(),
    }),
});

export const submitAdherenceSchema = z.object({
    body: z.object({
        userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid User ID"),
        weekStartDate: z.string().datetime(),
        workoutAdherence: z.number().min(0).max(100),
        nutritionAdherence: z.number().min(0).max(100),
        aiFeedback: z.string().optional(),
    }),
});
