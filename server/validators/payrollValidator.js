
import { z } from "zod";

export const generatePayrollSchema = z.object({
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(2020)
});

export const adjustPayrollSchema = z.object({
    basic: z.number().finite().min(0).optional(),
    hra: z.number().finite().min(0).optional(),
    allowances: z.number().finite().min(0).optional(),
    bonus: z.number().finite().min(0).optional(),
    deductions: z.number().finite().min(0).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one salary field must be provided"
    }
);
