const { z } = require('zod');
const { objectIdSchema, phoneSchema } = require('./common');

const loginSchema = z.object({
  body: z.object({
    phone: phoneSchema,
    password: z.string().min(1, 'Password is required').max(128),
  }),
});

const studentLoginSchema = z.object({
  body: z.object({
    phone: phoneSchema,
    studentId: objectIdSchema.optional(),
  }),
});

module.exports = {
  loginSchema,
  studentLoginSchema,
};
