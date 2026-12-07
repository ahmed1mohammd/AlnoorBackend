const AppError = require('../utils/AppError');

function validate(schema) {
  return function validateRequest(req, res, next) {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.slice(1).join('.') || issue.path.join('.'),
        message: issue.message,
      }));
      const err = new AppError('Validation failed', 400);
      err.details = details;
      return next(err);
    }

    if (result.data.body !== undefined) req.body = result.data.body;
    if (result.data.params !== undefined) req.params = result.data.params;
    if (result.data.query !== undefined) req.query = result.data.query;

    return next();
  };
}

module.exports = validate;
