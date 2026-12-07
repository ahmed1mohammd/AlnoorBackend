const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const login = asyncHandler(async (req, res) => {
  const result = await authService.loginAdminOrTeacher({
    phone: req.body.phone,
    password: req.body.password,
    ip: req.ip,
  });
  res.status(200).json({ status: 'success', data: result });
});

const studentLogin = asyncHandler(async (req, res) => {
  const result = await authService.loginStudentOrGuardian({
    phone: req.body.phone,
    studentId: req.body.studentId,
    ip: req.ip,
  });
  res.status(200).json({ status: 'success', data: result });
});

const me = asyncHandler(async (req, res) => {
  const result = await authService.getMe(req.user);
  res.status(200).json({ status: 'success', data: result });
});

module.exports = {
  login,
  studentLogin,
  me,
};
