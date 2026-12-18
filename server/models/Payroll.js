
import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },

        employeeSnapshot: {
            employeeCode: {
                type: String,
                required: true
            },
            fullName: {
                type: String,
                required: true
            },
            email: String,
            department: String,
            designation: String
        },

        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        year: {
            type: Number,
            required: true,
            min: 2020
        },

        earnings: {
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
            bonus: {
                type: Number,
                default: 0,
                min: 0
            }
        },

        grossSalary: {
            type: Number,
            required: true,
            min: 0
        },

        deductions: {
            type: Number,
            default: 0,
            min: 0
        },

        netSalary: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ["draft", "approved", "paid"],
            default: "draft"
        },

        generatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        paidAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate payroll for the same employee and month
payrollSchema.index(
    {
        employee: 1,
        month: 1,
        year: 1
    },
    {
        unique: true
    }
);

const Payroll = mongoose.model("Payroll", payrollSchema);

export default Payroll;
