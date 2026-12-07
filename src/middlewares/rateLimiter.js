const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const isProd = env.NODE_ENV === 'production';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 200 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many requests, please try again later' },
});

const loginIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isProd ? 5 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many login attempts, please try again later' },
});

const studentLoginPhoneLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isProd ? 5 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    return phone ? `phone:${phone}` : req.ip;
  },
  message: { status: 'error', message: 'Too many login attempts, please try again later' },
});

module.exports = {
  apiLimiter,
  loginIpLimiter,
  studentLoginPhoneLimiter,
};
