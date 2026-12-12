
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.substring(7)
        : null;

    const token =
      req.cookies?.token ||
      req.body?.token ||
      bearerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");

      return res.status(500).json({
        success: false,
        message: "Authentication configuration error",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.email) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    req.user = decoded;

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

const checkUserRole = (requiredRole) => {
  return async (req, res, next) => {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          message: "User authentication required",
        });
      }

      const userDetails = await User.findById(req.user.id).select(
        "accountType"
      );

      if (!userDetails) {
        return res.status(401).json({
          success: false,
          message: "User account not found",
        });
      }

      if (userDetails.accountType !== requiredRole) {
        return res.status(403).json({
          success: false,
          message: `This route is restricted to ${requiredRole}s`,
        });
      }

      return next();
    } catch (error) {
      console.error("Role verification failed:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to verify user role",
      });
    }
  };
};

exports.isStudent = checkUserRole("Student");
exports.isInstructor = checkUserRole("Instructor");
exports.isAdmin = checkUserRole("Admin");
