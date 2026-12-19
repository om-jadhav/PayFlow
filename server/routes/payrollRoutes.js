
import express from "express";

import { generatePayroll, fetchPayrollHistory, fetchPayrollById } from "../controllers/payrollController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { generatePayrollSchema } from "../validators/payrollValidator.js";


const router = express.Router();

// Payroll generation is restricted to admins
router.use(protect, authorize("admin"));
router.get("/", fetchPayrollHistory);
router.get("/:id", fetchPayrollById);
router.post(
    "/generate",
    validate(generatePayrollSchema),
    generatePayroll
);

export default router;
