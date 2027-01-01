export const validate = (schema, source = "body") => (req, res, next) => {
  const dataToValidate = req[source];
  const result = schema.safeParse(dataToValidate);

  if (!result.success) {
    return res.status(400).json({
      error: "Validation Error",
      details: result.error.flatten().fieldErrors,
    });
  }

  // Attach sanitized data to request
  if (source === "body") req.validatedBody = result.data;
  if (source === "query") req.validatedQuery = result.data;
  if (source === "params") req.validatedParams = result.data;

  next();
};