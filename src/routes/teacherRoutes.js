const express = require('express');
const teacherController = require('../controllers/teacherController');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { idParamSchema } = require('../validators/common');
const {
  createLessonSchema,
  updateLessonStatusSchema,
  createReportSchema,
} = require('../validators/teacherValidator');

const router = express.Router();

router.use(authenticate, requireRole('teacher'));

router.get('/students', teacherController.getMyStudents);
router.get('/students/:id', validate(idParamSchema), teacherController.getStudentPage);

router.post('/lessons', validate(createLessonSchema), teacherController.createLesson);
router.get('/lessons', teacherController.listMyLessons);
router.patch(
  '/lessons/:id/status',
  validate(updateLessonStatusSchema),
  teacherController.updateLessonStatus
);

router.post('/reports', validate(createReportSchema), teacherController.createReport);

router.get('/earnings', teacherController.getMyEarnings);

module.exports = router;
