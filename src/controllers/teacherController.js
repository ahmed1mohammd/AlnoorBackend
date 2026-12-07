const asyncHandler = require('../utils/asyncHandler');
const teacherService = require('../services/teacherService');

const getMyStudents = asyncHandler(async (req, res) => {
  const students = await teacherService.getMyStudents(req.user.teacherId);
  res.status(200).json({ status: 'success', data: { students } });
});

const getStudentPage = asyncHandler(async (req, res) => {
  const data = await teacherService.getStudentPage(req.user.teacherId, req.params.id);
  res.status(200).json({ status: 'success', data });
});

const createLesson = asyncHandler(async (req, res) => {
  const data = await teacherService.createLesson(req.user.teacherId, req.body);
  res.status(201).json({ status: 'success', data });
});

const listMyLessons = asyncHandler(async (req, res) => {
  const lessons = await teacherService.listMyLessons(req.user.teacherId);
  res.status(200).json({ status: 'success', data: { lessons } });
});

const updateLessonStatus = asyncHandler(async (req, res) => {
  const lesson = await teacherService.updateLessonStatus(
    req.user.teacherId,
    req.params.id,
    req.body.status
  );
  res.status(200).json({ status: 'success', data: { lesson } });
});

const createReport = asyncHandler(async (req, res) => {
  const report = await teacherService.createReport(req.user.teacherId, req.body);
  res.status(201).json({ status: 'success', data: { report } });
});

const getMyEarnings = asyncHandler(async (req, res) => {
  const earnings = await teacherService.getMyEarnings(req.user.teacherId);
  res.status(200).json({ status: 'success', data: earnings });
});

module.exports = {
  getMyStudents,
  getStudentPage,
  createLesson,
  listMyLessons,
  updateLessonStatus,
  createReport,
  getMyEarnings,
};
