const authService = require('../services/auth.service');
const activityService = require('../services/activity.service');
const otpUtil = require('../utils/otp');
const mailer = require('../utils/mailer');
const UserOtp = require('../models/UserOtp');
const User = require('../models/User');
const Activity = require('../models/Activity');

exports.login = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const user = await authService.getUserByEmail(email);
        if (!user || !(await authService.validateUser(user, password))) {
            await Activity.create({ type: 'ACCESS', status: 'DENIED', licensePlate: '', message: `Failed login attempt for ${email}` });
            return res.status(400).send({ message: 'Either email or password is incorrect.', data: null, success: false });
        }

        await Activity.create({ type: 'ACCESS', status: 'AUTHORIZED', licensePlate: '', message: `User ${email} logged in` });
        const token = authService.generateAccessToken(user._id.toString(), email);

        res.status(200).send({ message: 'Login successful.', data: token, success: true });
    } catch (error) {
        next(error);
    }
};

exports.logout = (req, res, next) => {
    try {
        Activity.create({ type: 'ACCESS', status: 'INFO', licensePlate: '', message: 'User logged out' });
        res.status(200).send({ message: 'Logout successful', data: null, success: true });
    } catch (error) {
        next(error);
    }
};

exports.validateEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() }).lean();
        if (!user) return res.status(404).json({ error: 'Email not found' });

        await Activity.create({ type: 'ACCESS', status: 'INFO', licensePlate: user.licensePlate, message: `User validated email: ${email}` });
        const otp = otpUtil.generateOtp();
        await mailer.sendOTP(email, otp);
        await UserOtp.findOneAndUpdate({ email }, { email, otp }, { upsert: true, new: true });

        return res.status(200).json(user);
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const userOtp = await UserOtp.findOne({ email });
        if (!userOtp) return res.status(404).json({ error: 'Email not found' });
        if (userOtp.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });

        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.confirmPassword = async (req, res) => {
    try {
        const { email, otp, password } = req.body;
        const userOtp = await UserOtp.findOne({ email });
        if (!userOtp) return res.status(404).json({ error: 'Email not found' });
        if (userOtp.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });

        const hashedPassword = await authService.hashPassword(password);
        await User.findOneAndUpdate({ email }, { password: hashedPassword });

        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};