const express = require('express');
const studentController = require('../controllers/studentController');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/role');

const router = express.Router();

router.use(authenticate, requireRole('student'));

router.get('/profile', studentController.getMyProfile);
router.get('/ratings', studentController.getMyRatings);
router.get('/homework', studentController.getMyHomework);
router.get('/reports', studentController.getMyReports);

module.exports = router;
