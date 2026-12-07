const Student = require('../models/Student');
const Subscription = require('../models/Subscription');
const Report = require('../models/Report');
const AppError = require('../utils/AppError');
const { calculateGrowthTrend } = require('../utils/growthTrend');

async function getMyProfile(studentId) {
  const student = await Student.findById(studentId).populate({
    path: 'teacher',
    populate: { path: 'user', select: 'name' },
  });

  if (!student) {
    throw new AppError('Student not found', 404);
  }

  const subscriptions = await Subscription.find({ student: studentId })
    .populate('package', 'name type lessonsPerMonth priceEGP')
    .sort({ createdAt: -1 });

  return {
    student,
    subscriptions,
  };
}

async function getMyRatings(studentId) {
  const reports = await Report.find({ student: studentId })
    .select('type stars lesson createdAt')
    .sort({ createdAt: 1 });

  const lessonStars = reports
    .filter((r) => r.type === 'lesson')
    .map((r) => r.stars);

  const growthTrend = calculateGrowthTrend(lessonStars);

  return {
    growthTrend,
    ratings: [...reports].reverse(),
  };
}

async function getMyHomework(studentId) {
  return Report.find({
    student: studentId,
    homework: { $nin: ['', null] },
  })
    .select('type homework stars createdAt teacher')
    .populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name' },
    })
    .sort({ createdAt: -1 });
}

async function getMyReports(studentId) {
  return Report.find({ student: studentId })
    .populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name' },
    })
    .sort({ createdAt: -1 });
}

module.exports = {
  getMyProfile,
  getMyRatings,
  getMyHomework,
  getMyReports,
};
