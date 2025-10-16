const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateOtpCode, hashOtpCode, compareOtp, generateResetToken } = require('../utils/otpGenerator');
const { registrationOtpEmail, forgotPasswordEmail } = require('../utils/emailTemplates');
const { sendEmail } = require('../config/nodemailer');
const { signToken } = require('../config/jwt');

// Helper: validate email
function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { email, password, confirmPassword, username } = req.body;

    if (!email || !password || !confirmPassword || !username) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Email không hợp lệ' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Mật khẩu phải ít nhất 8 ký tự' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Mật khẩu xác nhận không khớp' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email đã được sử dụng' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create OTP
    const otp = generateOtpCode();
    const hashedOtp = await hashOtpCode(otp);
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await User.create({
      email: email.toLowerCase(),
      username,
      password: hashedPassword,
      isVerified: false,
      otpCode: hashedOtp,
      otpExpires,
    });

    // Send OTP email
    const subject = `Xác thực tài khoản - ${process.env.APP_NAME || 'My App'}`;
    const html = registrationOtpEmail(otp);
    await sendEmail({ to: user.email, subject, html });

    return res.status(201).json({ message: 'Đăng ký thành công, vui lòng kiểm tra email để xác thực' });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/verify-otp
exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otpCode } = req.body;
    if (!email || !otpCode) {
      return res.status(400).json({ message: 'Thiếu email hoặc mã OTP' });
    }

    if (!/^[0-9]{6}$/.test(String(otpCode))) {
      return res.status(400).json({ message: 'Mã OTP không hợp lệ' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Email không tồn tại' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Tài khoản đã được xác thực' });
    }

    if (!user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'Mã OTP đã hết hạn, vui lòng yêu cầu lại' });
    }

    const valid = await compareOtp(String(otpCode), user.otpCode);
    if (!valid) {
      return res.status(400).json({ message: 'Mã OTP không đúng' });
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    return res.json({ message: 'Xác thực thành công, bạn có thể đăng nhập' });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/resend-otp
exports.resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Thiếu email' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Email không tồn tại' });

    if (user.isVerified) return res.status(400).json({ message: 'Tài khoản đã được xác thực' });

    const otp = generateOtpCode();
    const hashedOtp = await hashOtpCode(otp);
    user.otpCode = hashedOtp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const subject = `Xác thực tài khoản - ${process.env.APP_NAME || 'My App'}`;
    const html = registrationOtpEmail(otp);
    await sendEmail({ to: user.email, subject, html });

    return res.json({ message: 'Đã gửi lại mã OTP' });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Thiếu email hoặc mật khẩu' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });

    if (!user.isVerified) {
      return res.status(401).json({ message: 'Tài khoản chưa xác thực', requiresVerification: true });
    }

    const token = signToken(user._id.toString());
    return res.json({ token });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Thiếu email' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(200).json({ message: 'Email gửi thành công' }); // Prevent enumeration

    if (!user.isVerified) return res.status(400).json({ message: 'Tài khoản chưa xác thực' });

    const resetToken = generateResetToken();
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset/${resetToken}`;
    const subject = `Đặt lại mật khẩu - ${process.env.APP_NAME || 'My App'}`;
    const html = forgotPasswordEmail(resetUrl);
    await sendEmail({ to: user.email, subject, html });

    return res.json({ message: 'Email gửi thành công' });
  } catch (err) {
    return next(err);
  }
};

// GET /api/auth/reset/:token
exports.verifyResetToken = async (req, res, next) => {
  try {
    const { token } = req.params;
    if (!token) return res.status(400).json({ message: 'Thiếu token' });

    const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });

    return res.json({ message: 'Token hợp lệ' });
  } catch (err) {
    return next(err);
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password, confirmPassword } = req.body;
    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Thiếu thông tin' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Mật khẩu phải ít nhất 8 ký tự' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Mật khẩu xác nhận không khớp' });
    }

    const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.lastPasswordReset = new Date();
    await user.save();

    return res.json({ message: 'Đặt lại mật khẩu thành công' });
  } catch (err) {
    return next(err);
  }
};
