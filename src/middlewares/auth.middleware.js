import jwt from 'jsonwebtoken';

import AppError from '../utils/AppError.js';
import asyncHandler from './asyncHandler.middleware.js';

// Reads token from Authorization: Bearer <token> header
export const isLoggedIn = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized, please login to continue', 401));
  }

  const token = authHeader.split(' ')[1];

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (!decoded) {
    return next(new AppError('Unauthorized, please login to continue', 401));
  }

  // Attach decoded user payload to request
  req.user = decoded;

  next();
});

// Check if the logged-in user has the required role(s)
export const authorizeRoles = (...roles) =>
  asyncHandler(async (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to access this route', 403)
      );
    }

    next();
  });
