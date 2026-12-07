const asyncHandler = require('../utils/asyncHandler');
const joinService = require('../services/joinService');

const redirectToLesson = asyncHandler(async (req, res) => {
  const meetingLink = await joinService.resolveJoinToken(req.params.joinToken);
  res.redirect(302, meetingLink);
});

module.exports = {
  redirectToLesson,
};
