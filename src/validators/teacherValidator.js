const { z } = require('zod');
const { objectIdSchema } = require('./common');
const { validateMeetingLink } = require('../utils/meetingLink');

const createLessonSchema = z.object({
  body: z
    .object({
      type: z.enum(['individual', 'group']),
      studentId: objectIdSchema.optional(),
      studentIds: z.array(objectIdSchema).min(1).optional(),
      scheduledAt: z.string().datetime({ message: 'scheduledAt must be a valid ISO datetime' }),
      platform: z.enum(['google_meet', 'zoom']),
      meetingLink: z.string().trim().url('Invalid meeting link'),
      price: z.number().min(0),
    })
    .superRefine((data, ctx) => {
      if (data.type === 'individual' && !data.studentId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['studentId'],
          message: 'studentId is required for individual lessons',
        });
      }
      if (data.type === 'group' && (!data.studentIds || data.studentIds.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['studentIds'],
          message: 'studentIds is required for group lessons',
        });
      }
      const linkCheck = validateMeetingLink(data.meetingLink, data.platform);
      if (!linkCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['meetingLink'],
          message: linkCheck.message,
        });
      }
    }),
});

const updateLessonStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(['scheduled', 'completed', 'cancelled']),
  }),
});

const createReportSchema = z.object({
  body: z.object({
    studentId: objectIdSchema,
    lessonId: objectIdSchema.optional(),
    type: z.enum(['lesson', 'monthly_exam']),
    stars: z.number().int().min(1).max(5),
    note: z.string().trim().max(2000).optional(),
    homework: z.string().trim().max(2000).optional(),
  }),
});

module.exports = {
  createLessonSchema,
  updateLessonStatusSchema,
  createReportSchema,
};
