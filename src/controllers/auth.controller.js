import asyncHandler from '../middlewares/asyncHandler.middleware.js';
import AppError from '../utils/AppError.js';
import User from '../models/User.model.js';

/**
 * @REGISTER
 * @ROUTE @POST /api/v1/auth/register
 * @ACCESS Public
 */
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return next(new AppError('Name, email, and password are required', 400));
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    return next(new AppError('An account with this email already exists', 409));
  }

  // Only allow ADMIN role if explicitly passed — default is USER
  const user = await User.create({
    name,
    email,
    password,
    role: role === 'ADMIN' ? 'ADMIN' : 'USER',
  });

  if (!user) {
    return next(new AppError('Registration failed, please try again', 400));
  }

  const token = user.generateJWTToken();

  user.password = undefined;

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    token,
    user,
  });
});

/**
 * @LOGIN
 * @ROUTE @POST /api/v1/auth/login
 * @ACCESS Public
 */
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required', 400));
  }

  const user = await User.findOne({ email }).select('+password');

  if (!(user && (await user.comparePassword(password)))) {
    return next(new AppError('Invalid email or password', 401));
  }

  const token = user.generateJWTToken();

  user.password = undefined;

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    token,
    user,
  });
});

/**
 * @ME
 * @ROUTE @GET /api/v1/auth/me
 * @ACCESS Private
 */
export const getMe = asyncHandler(async (req, res, _next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
});
