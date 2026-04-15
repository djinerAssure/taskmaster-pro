/**
 * @param {import("zod").ZodTypeAny} schema
 */
function validateRequest(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const issues = result.error.flatten();
      return res.status(400).json({
        error: "Validation failed",
        details: issues.fieldErrors,
      });
    }

    const { body, query, params } = result.data;
    if (body !== undefined) {
      req.body = body;
    }
    if (params !== undefined) {
      Object.assign(req.params, params);
    }
    if (query !== undefined) {
      Object.assign(req.query, query);
    }
    next();
  };
}

module.exports = { validateRequest };
