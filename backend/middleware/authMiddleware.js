
export const protect = async (req, res, next) => {
  try {
    const mockRole = req.headers['x-mock-role'] || 'campus_janta';
    
    req.user = {
      _id: 'mock_user_id',
      name: 'Mock User',
      role: mockRole,
      email: 'mock@iitg.ac.in'
    };

    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Role ${req.user?.role} is not authorized to access this route` });
    }
    next();
  };
};

export const blockCampusJanta = (req, res, next) => {
  if (req.user && req.user.role === 'campus_janta') {
    return res.status(403).json({ message: 'Campus Janta role is not allowed to access agenda routes' });
  }
  next();
};
