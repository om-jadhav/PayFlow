import express from "express";
import {
    generatePayroll,
    fetchPayrollHistory,
    fetchPayrollById,
    approvePayrollRecord,
    markPayrollPaid,
    adjustPayrollRecord
} from "../controllers/payrollController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
    generatePayrollSchema,
    adjustPayrollSchema
} from "../validators/payrollValidator.js";


const router = express.Router();

// Payroll generation is restricted to admins
router.use(protect, authorize("admin"));
router.get("/", fetchPayrollHistory);
router.get("/:id", fetchPayrollById);
router.patch("/:id/approve", approvePayrollRecord);
router.patch("/:id/pay", markPayrollPaid);
router.post(
    "/generate",
    validate(generatePayrollSchema),
    generatePayroll
);
router.patch(
    "/:id/adjust",
    validate(adjustPayrollSchema),
    adjustPayrollRecord
);
export default router;
