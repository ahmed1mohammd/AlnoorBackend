const crypto = require('crypto');
const bcrypt = require('bcrypt');
const env = require('../config/env');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Package = require('../models/Package');
const Subscription = require('../models/Subscription');
const Lesson = require('../models/Lesson');
const AppError = require('../utils/AppError');

async function addTeacher({ name, phone, vodafoneCashNumber }) {
  const existing = await User.findOne({ phone });
  if (existing) {
    throw new AppError('A user with this phone number already exists', 409);
  }

  const temporaryPassword = crypto.randomBytes(9).toString('base64url');
  const passwordHash = await bcrypt.hash(temporaryPassword, env.BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    name,
    phone,
    passwordHash,
    role: 'teacher',
    isActive: true,
  });

  const teacher = await Teacher.create({
    user: user._id,
    vodafoneCashNumber,
    ratePerLesson: 0,
  });

  return {
    teacher: {
      id: teacher._id,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
      },
      vodafoneCashNumber: teacher.vodafoneCashNumber,
      ratePerLesson: teacher.ratePerLesson,
    },
    temporaryPassword,
  };
}

async function listTeachers() {
  return Teacher.find().populate('user', 'name phone role isActive').sort({ createdAt: -1 });
}

async function setTeacherRate(teacherId, ratePerLesson) {
  const teacher = await Teacher.findByIdAndUpdate(
    teacherId,
    { ratePerLesson },
    { new: true, runValidators: true }
  ).populate('user', 'name phone role isActive');

  if (!teacher) {
    throw new AppError('Teacher not found', 404);
  }
  return teacher;
}

async function createStudent(data) {
  if (data.teacher) {
    const teacherExists = await Teacher.exists({ _id: data.teacher });
    if (!teacherExists) {
      throw new AppError('Assigned teacher not found', 404);
    }
  }
  return Student.create(data);
}

async function listStudents() {
  return Student.find()
    .populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name phone' },
    })
    .sort({ createdAt: -1 });
}

async function getStudent(studentId) {
  const student = await Student.findById(studentId).populate({
    path: 'teacher',
    populate: { path: 'user', select: 'name phone' },
  });
  if (!student) {
    throw new AppError('Student not found', 404);
  }
  return student;
}

async function updateStudent(studentId, data) {
  if (data.teacher) {
    const teacherExists = await Teacher.exists({ _id: data.teacher });
    if (!teacherExists) {
      throw new AppError('Assigned teacher not found', 404);
    }
  }

  const student = await Student.findByIdAndUpdate(studentId, data, {
    new: true,
    runValidators: true,
  });

  if (!student) {
    throw new AppError('Student not found', 404);
  }
  return student;
}

async function deleteStudent(studentId) {
  const student = await Student.findByIdAndDelete(studentId);
  if (!student) {
    throw new AppError('Student not found', 404);
  }
  return student;
}

async function assignTeacher(studentId, teacherId) {
  const teacherExists = await Teacher.exists({ _id: teacherId });
  if (!teacherExists) {
    throw new AppError('Teacher not found', 404);
  }

  const student = await Student.findByIdAndUpdate(
    studentId,
    { teacher: teacherId },
    { new: true, runValidators: true }
  ).populate({
    path: 'teacher',
    populate: { path: 'user', select: 'name phone' },
  });

  if (!student) {
    throw new AppError('Student not found', 404);
  }
  return student;
}

async function createPackage(data) {
  return Package.create(data);
}

async function listPackages() {
  return Package.find().sort({ priceEGP: 1 });
}

async function createSubscription({ studentId, packageId }) {
  const [student, pkg] = await Promise.all([
    Student.findById(studentId),
    Package.findById(packageId),
  ]);

  if (!student) {
    throw new AppError('Student not found', 404);
  }
  if (!pkg) {
    throw new AppError('Package not found', 404);
  }

  return Subscription.create({
    student: student._id,
    package: pkg._id,
    payments: [],
    remainingBalance: pkg.priceEGP,
  });
}

async function addPayment(subscriptionId, { amount, method }) {
  const subscription = await Subscription.findById(subscriptionId).populate('package');
  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  subscription.payments.push({ amount, method, paidAt: new Date() });

  const totalPaid = subscription.payments.reduce((sum, p) => sum + p.amount, 0);
  subscription.remainingBalance = Math.max(0, subscription.package.priceEGP - totalPaid);

  await subscription.save();
  return subscription;
}

async function listSubscriptions() {
  return Subscription.find()
    .populate('student', 'name phone status')
    .populate('package', 'name type lessonsPerMonth priceEGP')
    .sort({ createdAt: -1 });
}

async function getFinanceSummary() {
  const [paymentAgg, lessonAgg] = await Promise.all([
    Subscription.aggregate([
      { $unwind: { path: '$payments', preserveNullAndEmptyArrays: false } },
      {
        $group: {
          _id: '$payments.method',
          totalEGP: { $sum: '$payments.amount' },
          count: { $sum: 1 },
        },
      },
    ]),
    Lesson.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$status',
          totalPriceEGP: { $sum: '$price' },
          totalTeacherEGP: { $sum: '$teacherAmount' },
          totalAcademyEGP: { $sum: '$academyAmount' },
          lessonCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const paymentsByMethod = {
    vodafone_cash: 0,
    instapay: 0,
  };
  let totalCollectedEGP = 0;

  for (const row of paymentAgg) {
    paymentsByMethod[row._id] = row.totalEGP;
    totalCollectedEGP += row.totalEGP;
  }

  let totalLessonPriceEGP = 0;
  let totalTeacherEarningsEGP = 0;
  let totalAcademyNetEGP = 0;
  const lessonsByStatus = {};

  for (const row of lessonAgg) {
    totalLessonPriceEGP += row.totalPriceEGP;
    totalTeacherEarningsEGP += row.totalTeacherEGP;
    totalAcademyNetEGP += row.totalAcademyEGP;
    lessonsByStatus[row._id] = {
      count: row.lessonCount,
      priceEGP: row.totalPriceEGP,
      teacherEGP: row.totalTeacherEGP,
      academyEGP: row.totalAcademyEGP,
    };
  }

  return {
    currency: 'EGP',
    totalCollectedEGP,
    paymentsByMethod,
    totalLessonPriceEGP,
    totalTeacherEarningsEGP,
    totalAcademyNetEGP,
    lessonsByStatus,
  };
}

module.exports = {
  addTeacher,
  listTeachers,
  setTeacherRate,
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  assignTeacher,
  createPackage,
  listPackages,
  createSubscription,
  addPayment,
  listSubscriptions,
  getFinanceSummary,
};
