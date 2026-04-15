const db = require('../models');

const auditLog = (action, entity) => {
  return async (req, res, next) => {
    // Store original json method to intercept response
    const originalJson = res.json.bind(res);

    res.json = (data) => {
      // Only log on successful operations
      if (data && data.success) {
        const logEntry = {
          userId: req.user ? req.user.id : null,
          action,
          entity,
          entityId: req.params.id || (data.data && data.data.id) || null,
          details: {
            method: req.method,
            path: req.originalUrl,
            body: req.method !== 'GET' ? sanitizeBody(req.body) : undefined,
          },
          ipAddress: req.ip || req.connection.remoteAddress,
        };

        // Fire and forget - don't block the response
        db.AuditLog.create(logEntry).catch((err) => {
          console.error('Audit log error:', err.message);
        });
      }

      return originalJson(data);
    };

    next();
  };
};

// Remove sensitive fields from logged body
const sanitizeBody = (body) => {
  if (!body) return undefined;
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'refreshToken', 'token', 'secret'];
  sensitiveFields.forEach((field) => {
    if (sanitized[field]) sanitized[field] = '[REDACTED]';
  });
  return sanitized;
};

module.exports = { auditLog };
