const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/validate-email', authController.validateEmail);
router.post('/verify-otp', authController.verifyOtp);
router.post('/confirm-password', authController.confirmPassword);

module.exports = router;
