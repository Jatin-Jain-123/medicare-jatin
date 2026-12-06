/**
 * Validates req.body / req.query / req.params with zod schemas.
 * Parsed (coerced, defaulted) values are exposed on req.valid.{body,query,params}.
 * A ZodError is turned into a 400 by the global error handler.
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  for (const key of ['params', 'query', 'body']) {
    if (schemas[key]) req.valid[key] = schemas[key].parse(req[key] ?? {});
  }
  next();
};
