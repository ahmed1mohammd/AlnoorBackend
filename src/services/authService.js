const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const { isLocked, recordFailure, clearFailures } = require('../utils/loginLockout');

function signToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

async function loginAdminOrTeacher({ phone, password, ip }) {
  const phoneKey = `staff:phone:${phone}`;
  const ipKey = `staff:ip:${ip}`;

  if (isLocked(phoneKey) || isLocked(ipKey)) {
    throw new AppError('Invalid credentials', 401);
  }

  const user = await User.findOne({ phone }).select('+passwordHash');
  if (!user || !user.isActive || !['admin', 'teacher'].includes(user.role)) {
    recordFailure(phoneKey);
    recordFailure(ipKey);
    throw new AppError('Invalid credentials', 401);
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    recordFailure(phoneKey);
    recordFailure(ipKey);
    throw new AppError('Invalid credentials', 401);
  }

  clearFailures(phoneKey);
  clearFailures(ipKey);

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      phone: user.phone,
      role: user.role,
    },
  };
}

async function loginStudentOrGuardian({ phone, studentId, ip }) {
  const phoneKey = `student:phone:${phone}`;
  const ipKey = `student:ip:${ip}`;

  if (isLocked(phoneKey) || isLocked(ipKey)) {
    throw new AppError('Unable to log in with provided details', 401);
  }

  const students = await Student.find({ phone }).select('_id name age country status teacher');

  if (!students || students.length === 0) {
    recordFailure(phoneKey);
    recordFailure(ipKey);
    throw new AppError('Unable to log in with provided details', 401);
  }

  if (students.length > 1 && !studentId) {
    return {
      requiresSelection: true,
      profiles: students.map((s) => ({
        id: s._id.toString(),
        name: s.name,
        age: s.age,
        country: s.country,
        status: s.status,
      })),
    };
  }

  let selected = students[0];
  if (studentId) {
    selected = students.find((s) => s._id.toString() === studentId);
    if (!selected) {
      recordFailure(phoneKey);
      recordFailure(ipKey);
      throw new AppError('Unable to log in with provided details', 401);
    }
  }

  clearFailures(phoneKey);
  clearFailures(ipKey);

  const token = signToken({
    sub: selected._id.toString(),
    role: 'student',
  });

  return {
    requiresSelection: false,
    token,
    student: {
      id: selected._id.toString(),
      name: selected.name,
      phone,
      age: selected.age,
      country: selected.country,
      status: selected.status,
      role: 'student',
    },
  };
}

async function getMe(currentUser) {
  if (currentUser.role === 'student') {
    const student = await Student.findById(currentUser.studentId).populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name phone' },
    });
    if (!student) {
      throw new AppError('Profile not found', 404);
    }
    return {
      role: 'student',
      profile: student,
    };
  }

  const user = await User.findById(currentUser.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'teacher') {
    const teacher = await Teacher.findOne({ user: user._id });
    return {
      role: 'teacher',
      user,
      teacher,
    };
  }

  return {
    role: user.role,
    user,
  };
}

module.exports = {
  loginAdminOrTeacher,
  loginStudentOrGuardian,
  getMe,
};
