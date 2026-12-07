const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { loginIpLimiter, studentLoginPhoneLimiter } = require('../middlewares/rateLimiter');
const { loginSchema, studentLoginSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/login', loginIpLimiter, validate(loginSchema), authController.login);

router.post(
  '/student-login',
  loginIpLimiter,
  studentLoginPhoneLimiter,
  validate(studentLoginSchema),
  authController.studentLogin
);

router.get('/me', authenticate, authController.me);

module.exports = router;
