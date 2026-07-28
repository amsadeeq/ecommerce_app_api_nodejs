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
        res.status(403).json({
          success: false,
          message: req.t("Insufficient Permissions"),
        });
      }
      next();
    } catch (error) {
      console.log("Role Authorization Error:", error);
      res.status(500).json({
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
