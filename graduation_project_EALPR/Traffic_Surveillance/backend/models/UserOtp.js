const { default: mongoose } = require("mongoose");

const userOtpSchema = new mongoose.Schema({
    email: String,
    otp: String,
});

const UserOtp = mongoose.model('userOtps', userOtpSchema);

module.exports= UserOtp