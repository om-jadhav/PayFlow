
import { getAuditLogs } from "../services/auditService.js";

export const fetchAuditLogs = async (req, res, next) => {
    try {
        const result = await getAuditLogs(req.query);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
