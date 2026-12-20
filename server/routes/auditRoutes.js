
import express from "express";

import { fetchAuditLogs } from "../controllers/auditController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin-only access
router.use(protect, authorize("admin"));

// Get audit logs
router.get("/", fetchAuditLogs);

export default router;
