const express = require('express');
const adminController = require('../controllers/adminController');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { idParamSchema } = require('../validators/common');
const {
  addTeacherSchema,
  setTeacherRateSchema,
  createStudentSchema,
  updateStudentSchema,
  assignTeacherSchema,
  createPackageSchema,
  createSubscriptionSchema,
  addPaymentSchema,
} = require('../validators/adminValidator');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

// Teachers
router.post('/teachers', validate(addTeacherSchema), adminController.addTeacher);
router.get('/teachers', adminController.listTeachers);
router.patch('/teachers/:id/rate', validate(setTeacherRateSchema), adminController.setTeacherRate);

// Students
router.post('/students', validate(createStudentSchema), adminController.createStudent);
router.get('/students', adminController.listStudents);
router.get('/students/:id', validate(idParamSchema), adminController.getStudent);
router.patch('/students/:id', validate(updateStudentSchema), adminController.updateStudent);
router.delete('/students/:id', validate(idParamSchema), adminController.deleteStudent);
router.patch(
  '/students/:id/assign-teacher',
  validate(assignTeacherSchema),
  adminController.assignTeacher
);

// Packages
router.post('/packages', validate(createPackageSchema), adminController.createPackage);
router.get('/packages', adminController.listPackages);

// Subscriptions & Payments
router.post(
  '/subscriptions',
  validate(createSubscriptionSchema),
  adminController.createSubscription
);
router.get('/subscriptions', adminController.listSubscriptions);
router.post(
  '/subscriptions/:id/payments',
  validate(addPaymentSchema),
  adminController.addPayment
);

// Finance
router.get('/finance/summary', adminController.getFinanceSummary);

module.exports = router;
