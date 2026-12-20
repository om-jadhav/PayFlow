import {
    generateMonthlyPayroll,
    getPayrollHistory,
    getPayrollById,
    approvePayroll,
    markPayrollAsPaid,
    adjustPayroll,
    getMyPayrollHistory,
    getMyPayrollById,
    getPayslipForAdmin,
    getMyPayslip
} from "../services/payrollService.js";
import { generatePayslipPDF } from "../services/payslipService.js";

export const generatePayroll = async (req, res, next) => {
    try {
        const { month, year } = req.body;

        const result = await generateMonthlyPayroll(
            month,
            year,
            req.user._id
        );

        res.status(201).json({
            success: true,
            message: "Payroll generated successfully",
            ...result
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate payroll record detected"
            });
        }

        next(error);
    }
};

export const fetchPayrollHistory = async (req, res, next) => {
    try {
        const result = await getPayrollHistory(req.query);

        res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};
export const fetchPayrollById = async (req, res, next) => {
    try {
        const payroll = await getPayrollById(req.params.id);

        res.status(200).json({
            success: true,
            payroll
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const approvePayrollRecord = async (req, res, next) => {
    try {
        const payroll = await approvePayroll(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Payroll approved successfully",
            payroll
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const markPayrollPaid = async (req, res, next) => {
    try {
        const payroll = await markPayrollAsPaid(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Payroll marked as paid successfully",
            payroll
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const adjustPayrollRecord = async (req, res, next) => {
    try {
        const payroll = await adjustPayroll(
            req.params.id,
            req.body,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Payroll adjusted successfully",
            payroll
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};
export const fetchMyPayrollHistory = async (req, res, next) => {
    try {
        if (!req.user.employee) {
            return res.status(403).json({
                success: false,
                message: "Employee account is not linked to an employee record"
            });
        }

        const result = await getMyPayrollHistory(
            req.query,
            req.user.employee
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const fetchMyPayrollById = async (req, res, next) => {
    try {
        if (!req.user.employee) {
            return res.status(403).json({
                success: false,
                message: "Employee account is not linked to an employee record"
            });
        }

        const payroll = await getMyPayrollById(
            req.params.id,
            req.user.employee
        );

        return res.status(200).json({
            success: true,
            payroll
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};
export const downloadAdminPayslip = async (req, res, next) => {
    try {
        const payroll = await getPayslipForAdmin(req.params.id);

        generatePayslipPDF(payroll, res);

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const downloadMyPayslip = async (req, res, next) => {
    try {
        if (!req.user.employee) {
            return res.status(403).json({
                success: false,
                message: "Employee account is not linked to an employee record"
            });
        }

        const payroll = await getMyPayslip(
            req.params.id,
            req.user.employee
        );

        generatePayslipPDF(payroll, res);

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};