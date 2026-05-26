
import { verifyAuthToken } from '../utils/authToken.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    const bearerToken = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : req.headers['x-auth-token'];

    if (bearerToken) {
      req.user = verifyAuthToken(bearerToken);
      return next();
    }

    const mockRole = req.headers['x-mock-role'] || 'campus_janta';

    req.user = {
      _id: req.headers['x-mock-user-id'] || 'mock_user_id',
      microsoftId: req.headers['x-microsoft-id'] || null,
      name: req.headers['x-user-name'] || 'Mock User',
      role: mockRole,
      email: req.headers['x-user-email'] || 'mock@iitg.ac.in'
    };

    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Strict middleware that requires a valid bearer token. Unlike `protect`,
// this will not create a mock user — it will return 401 if token is missing.
export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    const bearerToken = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : req.headers['x-auth-token'];

    if (!bearerToken) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    req.user = verifyAuthToken(bearerToken);
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token invalid' });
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
