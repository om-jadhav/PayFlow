
import express from "express";

import {
    login,
    logout,
    getMe
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { loginSchema } from "../validators/authValidator.js";

const router = express.Router();

// Public route
router.post("/login", validate(loginSchema), login);

// Protected routes
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

export default router;
