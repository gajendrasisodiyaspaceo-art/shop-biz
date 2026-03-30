const validate = (schema) => {
  return async (req, res, next) => {
    try {
      const validated = await schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      req.body = validated;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.inner.map((e) => ({
          field: e.path,
          message: e.message,
        })),
      });
    }
  };
};

module.exports = validate;
