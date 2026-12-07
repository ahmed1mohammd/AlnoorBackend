const express = require('express');
const joinController = require('../controllers/joinController');

const router = express.Router();

router.get('/:joinToken', joinController.redirectToLesson);

module.exports = router;
