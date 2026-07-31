import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const publicRoute = [
  "POST:/api/v1/auth/register",
  "POST:/api/v1/auth/login",
  "GET:/public/uploads",
];

// authMiddleware
export const authMiddleware = (req, res, next) => {
  try {
    // Get the request method and path
    const method = req.method;
    const path = req.path;
    const route = `${method}:${path}`;

    if (publicRoute.some((publicRoute) => route.includes(publicRoute))) {
      return next();
    }

    // Extract the token from the request headers
    const token = req.headers.authorization?.split(" ")[1];

    // If the token is missing, return an error response
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    const decoded = jwt.verify(token, process.env.SECRET);

    req.auth = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      userName: decoded.userName,
      phoneNumber: decoded.phoneNumber,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
