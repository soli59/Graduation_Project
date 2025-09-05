const activityService = require('../services/activity.service');
const User = require('../models/User');

exports.getRecentActivities = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).lean();
    const activities = await activityService.getRecentActivities(user);
    res.status(200).json(activities);
  } catch (err) {
    console.error('Error fetching activities:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getAllActivities = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).lean();
    const result = await activityService.getAllActivities(req.query, user);
    res.status(200).json(result);
  } catch (err) {
    console.error('Error fetching activities:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};