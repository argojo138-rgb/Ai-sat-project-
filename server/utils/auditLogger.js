const AuditLog = require('../models/AuditLog');

const recordAudit = async ({ req, action, resourceType, resourceId = '', details = '' }) => {
  try {
    await AuditLog.create({
      actor: req?.user?._id || null,
      actorName: req?.user?.name || 'System',
      action,
      resourceType,
      resourceId: String(resourceId),
      details,
      ip: req?.ip || req?.headers?.['x-forwarded-for'] || '',
    });
  } catch {
    // Non-blocking audit logging
  }
};

module.exports = { recordAudit };
