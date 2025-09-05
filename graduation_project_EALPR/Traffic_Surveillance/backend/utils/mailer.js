const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: "magamerfinal09@gmail.com",
        pass: "tecv nkwr frna kmit",
    },
});

exports.sendOTP = async (email, otp) => {
    await transporter.sendMail({
        from: 'Email Verification',
        to: email,
        subject: "Your OTP for Email Verification",
        text: `Your OTP is ${otp}`,
        html: `<h1>Your OTP is ${otp}</h1>`
    });
};
