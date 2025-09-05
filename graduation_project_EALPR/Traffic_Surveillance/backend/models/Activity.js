const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    type: String,          // 'SCAN', 'ACCESS', 'UPDATE', etc.
    status: String,        // 'AUTHORIZED', 'DENIED', 'ERROR', etc.
    licensePlate: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
});

const Activity = mongoose.model('activities', activitySchema);

module.exports = Activity;
