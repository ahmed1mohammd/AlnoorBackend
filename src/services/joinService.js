const Attendance = require('../models/Attendance');
const AppError = require('../utils/AppError');
const { validateMeetingLink } = require('../utils/meetingLink');

async function resolveJoinToken(joinToken) {
  if (!joinToken || typeof joinToken !== 'string' || joinToken.length < 16) {
    throw new AppError('Invalid join link', 404);
  }

  const attendance = await Attendance.findOne({ joinToken }).populate('lesson');
  if (!attendance || !attendance.lesson) {
    throw new AppError('Join link not found', 404);
  }

  if (attendance.lesson.status === 'cancelled') {
    throw new AppError('This lesson has been cancelled', 410);
  }

  const linkCheck = validateMeetingLink(attendance.lesson.meetingLink);
  if (!linkCheck.valid) {
    throw new AppError('Invalid meeting link configuration', 400);
  }

  if (!attendance.clickedAt) {
    attendance.clickedAt = new Date();
    await attendance.save();
  }

  return attendance.lesson.meetingLink;
}

module.exports = {
  resolveJoinToken,
};
