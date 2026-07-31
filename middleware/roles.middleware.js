const roleAuth = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.auth) {
        return res.status(401).json({
          success: false,
          message: req.t("Authentication Required"),
        });
      }

      if (!allowedRoles.includes(req.auth.role)) {
        return res.status(403).json({
          success: false,
          message: req.t("Insufficient Permissions"),
        });
      }

      return next();
    } catch (error) {
      console.log("Role Authorization Error:", error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};

const adminOnly = roleAuth(["admin"]);
const userOnly = roleAuth(["user"]);
const userAndAdmin = roleAuth(["user", "admin"]);

export { userOnly, adminOnly, userAndAdmin };
