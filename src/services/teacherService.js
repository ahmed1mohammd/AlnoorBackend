const crypto = require('crypto');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Lesson = require('../models/Lesson');
const Attendance = require('../models/Attendance');
const Report = require('../models/Report');
const AppError = require('../utils/AppError');
const { calculateGrowthTrend } = require('../utils/growthTrend');

async function getMyStudents(teacherId) {
  return Student.find({ teacher: teacherId }).sort({ name: 1 });
}

async function getStudentPage(teacherId, studentId) {
  const student = await Student.findOne({ _id: studentId, teacher: teacherId });
  if (!student) {
    throw new AppError('Student not found', 404);
  }

  const [reports, lessons] = await Promise.all([
    Report.find({ student: studentId, teacher: teacherId }).sort({ createdAt: 1 }),
    Lesson.find({
      teacher: teacherId,
      $or: [{ student: studentId }, { students: studentId }],
    }).sort({ scheduledAt: -1 }),
  ]);

  const lessonStars = reports
    .filter((r) => r.type === 'lesson')
    .map((r) => r.stars);

  const growthTrend = calculateGrowthTrend(lessonStars);

  return {
    student,
    growthTrend,
    reports: [...reports].reverse(),
    lessons,
  };
}

async function createLesson(teacherId, payload) {
  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }

  const targetStudentIds =
    payload.type === 'individual' ? [payload.studentId] : payload.studentIds;

  const uniqueStudentIds = [...new Set(targetStudentIds)];
  const assignedStudents = await Student.find({
    _id: { $in: uniqueStudentIds },
    teacher: teacherId,
  }).select('_id');

  if (assignedStudents.length !== uniqueStudentIds.length) {
    throw new AppError('One or more students are not assigned to you', 403);
  }

  const teacherAmount = teacher.ratePerLesson;
  const academyAmount = payload.price - teacherAmount;

  const lesson = await Lesson.create({
    teacher: teacherId,
    type: payload.type,
    student: payload.type === 'individual' ? uniqueStudentIds[0] : null,
    students: payload.type === 'group' ? uniqueStudentIds : [],
    scheduledAt: new Date(payload.scheduledAt),
    platform: payload.platform,
    meetingLink: payload.meetingLink,
    status: 'scheduled',
    price: payload.price,
    teacherAmount,
    academyAmount,
  });

  const attendanceDocs = uniqueStudentIds.map((studentId) => ({
    lesson: lesson._id,
    student: studentId,
    joinToken: crypto.randomBytes(24).toString('hex'),
    clickedAt: null,
  }));

  const attendance = await Attendance.insertMany(attendanceDocs);

  return {
    lesson,
    joinLinks: attendance.map((a) => ({
      studentId: a.student,
      joinToken: a.joinToken,
      joinPath: `/l/${a.joinToken}`,
    })),
  };
}

async function listMyLessons(teacherId) {
  return Lesson.find({ teacher: teacherId })
    .populate('student', 'name status')
    .populate('students', 'name status')
    .sort({ scheduledAt: -1 });
}

async function updateLessonStatus(teacherId, lessonId, status) {
  const lesson = await Lesson.findOneAndUpdate(
    { _id: lessonId, teacher: teacherId },
    { status },
    { new: true, runValidators: true }
  );

  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }
  return lesson;
}

async function createReport(teacherId, payload) {
  const student = await Student.findOne({ _id: payload.studentId, teacher: teacherId });
  if (!student) {
    throw new AppError('Student not found or not assigned to you', 403);
  }

  if (payload.lessonId) {
    const lesson = await Lesson.findOne({ _id: payload.lessonId, teacher: teacherId });
    if (!lesson) {
      throw new AppError('Lesson not found', 404);
    }
  }

  return Report.create({
    student: payload.studentId,
    teacher: teacherId,
    lesson: payload.lessonId || null,
    type: payload.type,
    stars: payload.stars,
    note: payload.note || '',
    homework: payload.homework || '',
  });
}

async function getMyEarnings(teacherId) {
  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }

  const lessons = await Lesson.find({
    teacher: teacherId,
    status: { $ne: 'cancelled' },
  }).sort({ scheduledAt: -1 });

  let completedEGP = 0;
  let scheduledEGP = 0;

  for (const lesson of lessons) {
    if (lesson.status === 'completed') {
      completedEGP += lesson.teacherAmount;
    } else if (lesson.status === 'scheduled') {
      scheduledEGP += lesson.teacherAmount;
    }
  }

  return {
    currency: 'EGP',
    ratePerLesson: teacher.ratePerLesson,
    completedEGP,
    scheduledEGP,
    totalEGP: completedEGP + scheduledEGP,
    lessonsCount: lessons.length,
  };
}

module.exports = {
  getMyStudents,
  getStudentPage,
  createLesson,
  listMyLessons,
  updateLessonStatus,
  createReport,
  getMyEarnings,
};
