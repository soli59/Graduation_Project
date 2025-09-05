const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
exports.getUserByEmail = async (email) => {
    return await User.findOne({ email });
};

exports.validateUser = async (user, password) => {
    return await bcrypt.compare(password, user.password);
};

exports.generateAccessToken = (id, email) => {
    return jwt.sign({ userId: id, email }, "aaf2e1533505898bbb07257baa458af79231a415c315dfc69a0c3ff1512c5652", { expiresIn: '1d' });
};
exports.hashPassword = async (password) => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
};