
import "dotenv/config";

import connectDB from "./config/db.js";
import User from "./models/User.js";

const seedAdmin = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12) {
            throw new Error(
                "Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in .env"
            );
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const admin = await User.create({
            name: "PayFlow Admin",
            email,
            password,
            role: "admin"
        });

        console.log("Admin account created successfully!");
        console.log(`Admin email: ${admin.email}`);

    } catch (error) {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        const mongoose = await import("mongoose");
        await mongoose.default.disconnect();
    }
};

seedAdmin();
