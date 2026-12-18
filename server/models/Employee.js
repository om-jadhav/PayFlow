
import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
    {
        employeeCode: {
            type: String,
            required: [true, "Employee code is required"],
            unique: true,
            trim: true,
            uppercase: true
        },

        fullName: {
            type: String,
            required: [true, "Employee name is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Employee email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true
        },

        designation: {
            type: String,
            required: [true, "Designation is required"],
            trim: true
        },

        joiningDate: {
            type: Date,
            required: [true, "Joining date is required"]
        },

        salary: {
            basic: {
                type: Number,
                required: true,
                min: 0
            },

            hra: {
                type: Number,
                default: 0,
                min: 0
            },

            allowances: {
                type: Number,
                default: 0,
                min: 0
            },

            deductions: {
                type: Number,
                default: 0,
                min: 0
            }
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;
