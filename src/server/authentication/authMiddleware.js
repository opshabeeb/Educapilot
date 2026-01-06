import { verifyToken } from "../helpers/auth.js";
import Admin from "../modals/Admin.js";

export const adminAuthMiddleware = (req, res, next) => {
  if (!req.user || req.user.role == "unapproved")
    return res.status(401).json({ message: "Unauthorized" });

  next();
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || req.user.role === "unapproved") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (req.user.role === "admin") {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden - Insufficient permissions",
        requiredRole: allowedRoles,
        userRole: req.user.role,
      });
    }

    next();
  };
};
