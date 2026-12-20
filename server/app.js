import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import "dotenv/config";
import authRoutes from "./routes/authRoutes.js";
import { authorize } from "./middleware/roleMiddleware.js";
import { protect } from "./middleware/authMiddleware.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true
    })
);

// Parse JSON request bodies
app.use(express.json());

// Parse cookies
app.use(cookieParser());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

app.use("/api", limiter);

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to PayFlow API"
    });
});
// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);

// Temporary RBAC testing route
app.get(
    "/api/admin-test",
    protect,
    authorize("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin! Access granted."
        });
    }
);
app.use("/api/payroll", payrollRoutes);
app.get(
    "/api/employee-test",
    protect,
    authorize("employee"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Employee! Access granted."
        });
    }
);
app.use("/api/audit-logs", auditRoutes);
export default app;