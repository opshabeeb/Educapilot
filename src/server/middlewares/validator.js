import { ZodError } from "zod";

export const Validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.input = parsed; // sanitized & validated data
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({
        success: false,
        message: "Validation failed",
        errors: error.issues.map((e) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      });
    }
    next(error);
  }
};
