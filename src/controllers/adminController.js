const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/adminService');

const addTeacher = asyncHandler(async (req, res) => {
  const data = await adminService.addTeacher(req.body);
  res.status(201).json({ status: 'success', data });
});

const listTeachers = asyncHandler(async (req, res) => {
  const teachers = await adminService.listTeachers();
  res.status(200).json({ status: 'success', data: { teachers } });
});

const setTeacherRate = asyncHandler(async (req, res) => {
  const teacher = await adminService.setTeacherRate(req.params.id, req.body.ratePerLesson);
  res.status(200).json({ status: 'success', data: { teacher } });
});

const createStudent = asyncHandler(async (req, res) => {
  const student = await adminService.createStudent(req.body);
  res.status(201).json({ status: 'success', data: { student } });
});

const listStudents = asyncHandler(async (req, res) => {
  const students = await adminService.listStudents();
  res.status(200).json({ status: 'success', data: { students } });
});

const getStudent = asyncHandler(async (req, res) => {
  const student = await adminService.getStudent(req.params.id);
  res.status(200).json({ status: 'success', data: { student } });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await adminService.updateStudent(req.params.id, req.body);
  res.status(200).json({ status: 'success', data: { student } });
});

const deleteStudent = asyncHandler(async (req, res) => {
  await adminService.deleteStudent(req.params.id);
  res.status(200).json({ status: 'success', data: null });
});

const assignTeacher = asyncHandler(async (req, res) => {
  const student = await adminService.assignTeacher(req.params.id, req.body.teacherId);
  res.status(200).json({ status: 'success', data: { student } });
});

const createPackage = asyncHandler(async (req, res) => {
  const pkg = await adminService.createPackage(req.body);
  res.status(201).json({ status: 'success', data: { package: pkg } });
});

const listPackages = asyncHandler(async (req, res) => {
  const packages = await adminService.listPackages();
  res.status(200).json({ status: 'success', data: { packages } });
});

const createSubscription = asyncHandler(async (req, res) => {
  const subscription = await adminService.createSubscription(req.body);
  res.status(201).json({ status: 'success', data: { subscription } });
});

const addPayment = asyncHandler(async (req, res) => {
  const subscription = await adminService.addPayment(req.params.id, req.body);
  res.status(200).json({ status: 'success', data: { subscription } });
});

const listSubscriptions = asyncHandler(async (req, res) => {
  const subscriptions = await adminService.listSubscriptions();
  res.status(200).json({ status: 'success', data: { subscriptions } });
});

const getFinanceSummary = asyncHandler(async (req, res) => {
  const summary = await adminService.getFinanceSummary();
  res.status(200).json({ status: 'success', data: summary });
});

module.exports = {
  addTeacher,
  listTeachers,
  setTeacherRate,
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  assignTeacher,
  createPackage,
  listPackages,
  createSubscription,
  addPayment,
  listSubscriptions,
  getFinanceSummary,
};
