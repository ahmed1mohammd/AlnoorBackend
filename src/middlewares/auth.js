const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication required', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  if (payload.role === 'admin' || payload.role === 'teacher') {
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive || user.role !== payload.role) {
      throw new AppError('Authentication required', 401);
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      phone: user.phone,
    };

    if (user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: user._id });
      if (!teacher) {
        throw new AppError('Teacher profile not found', 401);
      }
      req.user.teacherId = teacher._id.toString();
    }

    return next();
  }

  if (payload.role === 'student') {
    const student = await Student.findById(payload.sub);
    if (!student) {
      throw new AppError('Authentication required', 401);
    }

    req.user = {
      id: student._id.toString(),
      studentId: student._id.toString(),
      role: 'student',
      name: student.name,
      phone: student.phone,
    };
    return next();
  }

  throw new AppError('Authentication required', 401);
});

module.exports = authenticate;
