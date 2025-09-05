const Activity = require('../models/Activity');

exports.getRecentActivities = async (user) => {
    const filter = user.permission !== 'super-admin' ? { type: 'SCAN' } : {};
    return await Activity.find(filter).sort({ timestamp: -1 }).limit(10).lean();
};

exports.getAllActivities = async (query, user) => {
    const { licensePlate, status, type, page = 1, limit = 20, startDate, endDate } = query;
    const skip = (page - 1) * parseInt(limit);
    const filter = {};

    if (licensePlate) filter.licensePlate = { $regex: licensePlate, $options: 'i' };
    if (status && status !== 'ALL') filter.status = status;
    if (user.permission !== 'super-admin') filter.type = 'SCAN';
    else if (type && type !== 'ALL') filter.type = type;

    if (startDate || endDate) {
        filter.timestamp = {};
        if (startDate) filter.timestamp.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filter.timestamp.$lte = end;
        }
    }

    const totalCount = await Activity.countDocuments(filter);
    const activities = await Activity.find(filter).sort({ timestamp: -1 }).skip(skip).limit(parseInt(limit)).lean();

    return { activities, totalCount, totalPages: Math.ceil(totalCount / limit), currentPage: parseInt(page) };
};
