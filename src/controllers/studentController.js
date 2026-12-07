const asyncHandler = require('../utils/asyncHandler');
const studentService = require('../services/studentService');

const getMyProfile = asyncHandler(async (req, res) => {
  const data = await studentService.getMyProfile(req.user.studentId);
  res.status(200).json({ status: 'success', data });
});

const getMyRatings = asyncHandler(async (req, res) => {
  const data = await studentService.getMyRatings(req.user.studentId);
  res.status(200).json({ status: 'success', data });
});

const getMyHomework = asyncHandler(async (req, res) => {
  const homework = await studentService.getMyHomework(req.user.studentId);
  res.status(200).json({ status: 'success', data: { homework } });
});

const getMyReports = asyncHandler(async (req, res) => {
  const reports = await studentService.getMyReports(req.user.studentId);
  res.status(200).json({ status: 'success', data: { reports } });
});

module.exports = {
  getMyProfile,
  getMyRatings,
  getMyHomework,
  getMyReports,
};
