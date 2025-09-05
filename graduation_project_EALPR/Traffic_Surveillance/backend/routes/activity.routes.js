const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activity.controller');

router.get('/activities', activityController.getRecentActivities);
router.get('/all-activities', activityController.getAllActivities);

module.exports = router;