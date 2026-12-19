import {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deactivateEmployee
} from "../services/employeeService.js";

export const addEmployee = async (req, res, next) => {
    try {
        const result = await createEmployee(req.body, req.user._id);

        res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employee: result.employee,
            account: result.user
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

export const fetchEmployees = async (req, res, next) => {
    try {
        const result = await getAllEmployees(req.query);

        res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        next(error);
    }
};
export const fetchEmployeeById = async (req, res, next) => {
    try {
        const employee = await getEmployeeById(req.params.id);

        res.status(200).json({
            success: true,
            employee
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

export const editEmployee = async (req, res, next) => {
    try {
        const employee = await updateEmployee(
            req.params.id,
            req.body,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee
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

export const deactivateEmployeeAccount = async (req, res, next) => {
    try {
        const employee = await deactivateEmployee(req.params.id, req.user._id);

        res.status(200).json({
            success: true,
            message: "Employee deactivated successfully",
            employee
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