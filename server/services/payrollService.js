
import Employee from "../models/Employee.js";
import Payroll from "../models/Payroll.js";

const roundMoney = (amount) => {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
};

export const generateMonthlyPayroll = async (month, year, adminId) => {

    // 1. Find all active employees
    const employees = await Employee.find({
        status: "active"
    });

    if (employees.length === 0) {
        const error = new Error("No active employees found");
        error.statusCode = 404;
        throw error;
    }

    // 2. Find payroll records already generated for this period
    const existingPayrolls = await Payroll.find({
        month,
        year
    }).select("employee");

    const existingEmployeeIds = new Set(
        existingPayrolls.map((payroll) => payroll.employee.toString())
    );

    // 3. Select employees who do not have payroll yet
    const employeesToProcess = employees.filter(
        (employee) => !existingEmployeeIds.has(employee._id.toString())
    );

    if (employeesToProcess.length === 0) {
        const error = new Error(
            "Payroll has already been generated for all active employees in this period"
        );
        error.statusCode = 409;
        throw error;
    }

    // 4. Calculate payroll for every eligible employee
    const payrollData = employeesToProcess.map((employee) => {

        const basic = employee.salary.basic;
        const hra = employee.salary.hra || 0;
        const allowances = employee.salary.allowances || 0;
        const bonus = 0;
        const deductions = employee.salary.deductions || 0;

        const grossSalary = roundMoney(
            basic + hra + allowances + bonus
        );

        const netSalary = roundMoney(
            grossSalary - deductions
        );

        if (netSalary < 0) {
            const error = new Error(
                `Deductions exceed gross salary for ${employee.employeeCode}`
            );
            error.statusCode = 400;
            throw error;
        }

        return {
            employee: employee._id,

            employeeSnapshot: {
                employeeCode: employee.employeeCode,
                fullName: employee.fullName,
                email: employee.email,
                department: employee.department,
                designation: employee.designation
            },

            month,
            year,

            earnings: {
                basic,
                hra,
                allowances,
                bonus
            },

            grossSalary,
            deductions,
            netSalary,

            status: "draft",
            generatedBy: adminId
        };
    });

    // 5. Save payroll records
    const createdPayrolls = await Payroll.insertMany(
        payrollData,
        { ordered: true }
    );

    return {
        month,
        year,
        totalEmployees: employees.length,
        generatedCount: createdPayrolls.length,
        skippedCount: existingPayrolls.length,
        payrolls: createdPayrolls
    };
};

export const getPayrollHistory = async (query) => {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const limit = Math.min(
        100,
        Math.max(1, Number.parseInt(query.limit, 10) || 10)
    );

    const filter = {};

    if (query.month) {
        const month = Number(query.month);

        if (!Number.isInteger(month) || month < 1 || month > 12) {
            const error = new Error("Invalid month");
            error.statusCode = 400;
            throw error;
        }

        filter.month = month;
    }

    if (query.year) {
        const year = Number(query.year);

        if (!Number.isInteger(year) || year < 2020) {
            const error = new Error("Invalid year");
            error.statusCode = 400;
            throw error;
        }

        filter.year = year;
    }

    if (query.status) {
        if (!["draft", "approved", "paid"].includes(query.status)) {
            const error = new Error("Invalid payroll status");
            error.statusCode = 400;
            throw error;
        }

        filter.status = query.status;
    }

    const skip = (page - 1) * limit;

    const [payrolls, total] = await Promise.all([
        Payroll.find(filter)
            .populate("employee", "employeeCode fullName email")
            .populate("generatedBy", "name email")
            .sort({ year: -1, month: -1, createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Payroll.countDocuments(filter)
    ]);

    return {
        payrolls,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalRecords: total,
            limit
        }
    };
};
export const getPayrollById = async (id) => {
    const payroll = await Payroll.findById(id)
        .populate("employee", "employeeCode fullName email department designation")
        .populate("generatedBy", "name email")
        .populate("approvedBy", "name email");

    if (!payroll) {
        const error = new Error("Payroll record not found");
        error.statusCode = 404;
        throw error;
    }

    return payroll;
};