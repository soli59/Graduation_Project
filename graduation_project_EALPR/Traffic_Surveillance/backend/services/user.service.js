const User = require('../models/User');
const bcrypt = require('bcrypt');

exports.getAllUsers = async () => {
    return await User.find().lean();
};

exports.getUserById = async (id) => {
    return await User.findById(id).lean();
};

exports.createUser = async ({ email, password, permission }) => {
    const existing = await User.findOne({ email });
    if (existing) throw new Error('User already exists');
    const hashed = await bcrypt.hash(password, 10);
    return await User.create({ email, password: hashed, permission });
};

exports.updateUser = async (id, { email, permission, password }) => {
    const updates = { email, permission };
    if (password) updates.password = await bcrypt.hash(password, 10);
    return await User.findByIdAndUpdate(id, updates, { new: true });
};

exports.deleteUser = async (id) => {
    return await User.findByIdAndDelete(id);
};