
import { z } from "zod";

export const createEmployeeSchema = z.object({
    employeeCode: z.string().trim().min(2),
    fullName: z.string().trim().min(2),
    email: z.string().email().trim().toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters"),

    phone: z.string().trim().optional(),
    department: z.string().trim().min(2),
    designation: z.string().trim().min(2),
    joiningDate: z.coerce.date(),

    salary: z.object({
        basic: z.number().min(0),
        hra: z.number().min(0).default(0),
        allowances: z.number().min(0).default(0),
        deductions: z.number().min(0).default(0)
    })
});

export const updateEmployeeSchema = z.object({
    employeeCode: z.string().trim().min(2).optional(),
    fullName: z.string().trim().min(2).optional(),
    email: z.string().email().trim().toLowerCase().optional(),

    phone: z.string().trim().optional(),
    department: z.string().trim().min(2).optional(),
    designation: z.string().trim().min(2).optional(),
    joiningDate: z.coerce.date().optional(),

    salary: z.object({
        basic: z.number().min(0).optional(),
        hra: z.number().min(0).optional(),
        allowances: z.number().min(0).optional(),
        deductions: z.number().min(0).optional()
    }).optional(),

    status: z.enum(["active", "inactive"]).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
);
