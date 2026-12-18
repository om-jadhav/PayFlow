
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import jwt from "jsonwebtoken";

const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "15m"
        }
    );
};

export const loginUser = async (email, password) => {

    // Find user and explicitly include password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
        throw new Error("Your account has been deactivated");
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    // Employee accounts must have an active employee record
    if (user.role === "employee") {
        const employee = await Employee.findById(user.employee);

        if (!employee || employee.status !== "active") {
            throw new Error("Employee account is not active");
        }
    }

    const token = generateToken(user._id);

    return {
        token,
        user: user.toJSON()
    };
};
