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

export const getAuditLogs = async (query = {}) => {
  const {
    page = 1,
    limit = 10,
    action,
    targetType,
    startDate,
    endDate
  } = query;

  const filter = {};

  if (action) {
    filter.action = action;
  }

  if (targetType) {
    filter.targetType = targetType;
  }

  if (startDate || endDate) {
    filter.createdAt = {};

    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNumber = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 10)
  );

  const skip = (pageNumber - 1) * limitNumber;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber),

    AuditLog.countDocuments(filter)
  ]);

  return {
    logs,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber)
    }
  };
};
