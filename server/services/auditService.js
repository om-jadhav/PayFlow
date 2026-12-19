import AuditLog from "../models/AuditLogs.js";

export const logAuditAction = async ({
  performedBy,
  action,
  targetType,
  targetId,
  details = {}
}) => {
  try {
    const auditEntry = await AuditLog.create({
      performedBy,
      action,
      targetType,
      targetId,
      details
    });
    return auditEntry;
  } catch (error) {
    // Don't throw - audit logging failures shouldn't break the main operation
    console.error("Audit logging failed:", error.message);
    return null;
  }
};