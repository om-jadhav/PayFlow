import Employee from "../models/Employee.js";
import User from "../models/User.js";
import { logAuditAction } from "./auditService.js";

export const createEmployee = async (data, performedBy) => {
    const normalizedEmail = data.email.toLowerCase().trim();

    // Check both collections for duplicate email
    const existingEmployee = await Employee.findOne({
        email: normalizedEmail
    });

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingEmployee || existingUser) {
        const error = new Error("Email already exists");
        error.statusCode = 409;
        throw error;
    }

    const existingCode = await Employee.findOne({
        employeeCode: data.employeeCode.toUpperCase().trim()
    });

    if (existingCode) {
        const error = new Error("Employee code already exists");
        error.statusCode = 409;
        throw error;
    }

    let employee;

    try {
        // 1. Create employee record
        employee = await Employee.create({
            employeeCode: data.employeeCode,
            fullName: data.fullName,
            email: normalizedEmail,
            phone: data.phone,
            department: data.department,
            designation: data.designation,
            joiningDate: data.joiningDate,
            salary: data.salary
        });

        // 2. Create employee login account
        const user = await User.create({
            name: data.fullName,
            email: normalizedEmail,
            password: data.password,
            role: "employee",
            employee: employee._id
        });

        // Audit log for employee creation
        await logAuditAction({
            performedBy: performedBy,
            action: "create",
            targetType: "Employee",
            targetId: employee._id,
            details: {
                employeeCode: employee.employeeCode,
                fullName: employee.fullName,
                email: employee.email
            }
        });

        return {
            employee,
            user
        };

    } catch (error) {
        // Roll back employee record if account creation fails
        if (employee) {
            await Employee.deleteOne({ _id: employee._id });
        }

        if (error.code === 11000) {
            const duplicateError = new Error(
                "Employee email or employee code already exists"
            );
            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }
};

export const getAllEmployees = async (query) => {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const limit = Math.min(
        100,
        Math.max(1, Number.parseInt(query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const filter = {};

    // Search by name, email, employee code or department
    if (query.search?.trim()) {
        const search = query.search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            { fullName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { employeeCode: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } }
        ];
    }

    // Optional status filter
    if (["active", "inactive"].includes(query.status)) {
        filter.status = query.status;
    }

    const [employees, totalEmployees] = await Promise.all([
        Employee.find(filter)
            .select("-__v")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Employee.countDocuments(filter)
    ]);

    return {
        employees,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalEmployees / limit),
            totalEmployees,
            limit,
            hasNextPage: page * limit < totalEmployees,
            hasPreviousPage: page > 1
        }
    };
};

export const getEmployeeById = async (id) => {
    const employee = await Employee.findById(id).select("-__v");

    if (!employee) {
        const error = new Error("Employee not found");
        error.statusCode = 404;
        throw error;
    }

    return employee;
};

export const updateEmployee = async (id, data, performedBy) => {
    const employee = await Employee.findById(id);

    if (!employee) {
        const error = new Error("Employee not found");
        error.statusCode = 404;
        throw error;
    }

    const user = await User.findOne({ employee: employee._id });

    if (!user) {
        const error = new Error("Linked employee account not found");
        error.statusCode = 404;
        throw error;
    }

    // Check duplicate employee code
    if (data.employeeCode) {
        const existingCode = await Employee.findOne({
            employeeCode: data.employeeCode.toUpperCase(),
            _id: { $ne: employee._id }
        });

        if (existingCode) {
            const error = new Error("Employee code already exists");
            error.statusCode = 409;
            throw error;
        }
    }

    // Check email uniqueness in both collections
    if (data.email) {
        const email = data.email.toLowerCase().trim();

        const existingEmployee = await Employee.findOne({
            email,
            _id: { $ne: employee._id }
        });

        const existingUser = await User.findOne({
            email,
            _id: { $ne: user._id }
        });

        if (existingEmployee || existingUser) {
            const error = new Error("Email already exists");
            error.statusCode = 409;
            throw error;
        }

        data.email = email;
    }

    // Update employee fields
    const { salary, ...employeeFields } = data;

    Object.assign(employee, employeeFields);

    // Merge salary fields instead of replacing the entire object
    if (salary) {
        Object.assign(employee.salary, salary);
    }

    // Keep linked login account synchronized
    if (data.fullName) {
        user.name = data.fullName;
    }

    if (data.email) {
        user.email = data.email;
    }

    if (data.status === "inactive") {
        user.isActive = false;
    } else if (data.status === "active") {
        user.isActive = true;
    }

    // Audit log for employee update
    await logAuditAction({
        performedBy: performedBy,
        action: "update",
        targetType: "Employee",
        targetId: employee._id,
        details: {
            ...employeeFields,
            salary: employee.salary
        }
    });

    await employee.save();
    await user.save();

    return employee;
};

export const deactivateEmployee = async (id, performedBy) => {
    const employee = await Employee.findById(id);

    if (!employee) {
        const error = new Error("Employee not found");
        error.statusCode = 404;
        throw error;
    }

    if (employee.status === "inactive") {
        const error = new Error("Employee is already inactive");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOne({ employee: employee._id });

    if (!user) {
        const error = new Error("Linked employee account not found");
        error.statusCode = 404;
        throw error;
    }

    employee.status = "inactive";
    user.isActive = false;

    // Audit log for employee deactivation
    await logAuditAction({
        performedBy: performedBy,
        action: "deactivate",
        targetType: "Employee",
        targetId: employee._id,
        details: {
            employeeCode: employee.employeeCode,
            fullName: employee.fullName,
            status: "inactive"
        }
    });

    await employee.save();
    await user.save();

    return employee;
};