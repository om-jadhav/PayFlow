
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createEmployeeSchema } from "../validators/employeeValidator.js";
import { updateEmployeeSchema } from "../validators/employeeValidator.js";
import {
    addEmployee,
    fetchEmployees,
    fetchEmployeeById,
    editEmployee,
    deactivateEmployeeAccount
} from "../controllers/employeeController.js";

const router = express.Router();

// All employee management routes require admin access
router.use(protect, authorize("admin"));
router.post(
    "/",
    validate(createEmployeeSchema),
    addEmployee
);
router.get("/:id", fetchEmployeeById);
router.get("/", fetchEmployees);
router.put(
    "/:id",
    validate(updateEmployeeSchema),
    editEmployee
);
router.patch(
    "/:id/deactivate",
    deactivateEmployeeAccount
);

export default router;
