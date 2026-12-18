
import { loginUser } from "../services/authService.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
    path: "/"
};

// Login controller
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const { token, user } = await loginUser(email, password);

        res.cookie("token", token, cookieOptions);

        res.status(200).json({
            success: true,
            message: "Login successful",
            user
        });

    } catch (error) {
        if (
            error.message === "Invalid email or password" ||
            error.message === "Your account has been deactivated" ||
            error.message === "Employee account is not active"
        ) {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

// Logout controller
export const logout = (req, res) => {
    res.clearCookie("token", {
        ...cookieOptions,
        maxAge: undefined
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

// Get current logged-in user
export const getMe = (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
};
