const { z } = require('zod');
const { objectIdSchema, phoneSchema } = require('./common');

const addTeacherSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    vodafoneCashNumber: phoneSchema,
  }),
});

const setTeacherRateSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    ratePerLesson: z.number().min(0, 'Rate must be 0 or greater'),
  }),
});

const createStudentSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    age: z.number().int().min(3).max(120),
    country: z.string().trim().min(2).max(80),
    teacher: objectIdSchema.nullable().optional(),
    status: z.enum(['trial', 'active', 'paused']).optional(),
  }),
});

const updateStudentSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      phone: phoneSchema.optional(),
      age: z.number().int().min(3).max(120).optional(),
      country: z.string().trim().min(2).max(80).optional(),
      teacher: objectIdSchema.nullable().optional(),
      status: z.enum(['trial', 'active', 'paused']).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
});

const assignTeacherSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    teacherId: objectIdSchema,
  }),
});

const createPackageSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    type: z.enum(['individual', 'group']),
    lessonsPerMonth: z.number().int().min(1),
    priceEGP: z.number().min(0),
  }),
});

const createSubscriptionSchema = z.object({
  body: z.object({
    studentId: objectIdSchema,
    packageId: objectIdSchema,
  }),
});

const addPaymentSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    amount: z.number().positive('Payment amount must be positive'),
    method: z.enum(['vodafone_cash', 'instapay']),
  }),
});

module.exports = {
  addTeacherSchema,
  setTeacherRateSchema,
  createStudentSchema,
  updateStudentSchema,
  assignTeacherSchema,
  createPackageSchema,
  createSubscriptionSchema,
  addPaymentSchema,
};
