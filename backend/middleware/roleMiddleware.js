export const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
      try {
        // req.user should come from authMiddleware
        if (!req.user) {
          return res.status(401).json({
            message: "Unauthorized: User not logged in"
          });
        }
  
        const userRole = req.user.role;
  
        // check if user's role is allowed
        if (!allowedRoles.includes(userRole)) {
          return res.status(403).json({
            message: "Access Denied: You don't have permission"
          });
        }
  
        next();
      } catch (error) {
        return res.status(500).json({
          message: "Role middleware error",
          error: error.message
        });
      }
    };
  };