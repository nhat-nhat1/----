const crypto = require('crypto');
const bcrypt = require('bcryptjs');

function generateOtpCode() {
  // Create a 6-digit numeric OTP
  const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
  return otp;
}

async function hashOtpCode(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

async function compareOtp(plainOtp, hashedOtp) {
  return bcrypt.compare(plainOtp, hashedOtp);
}

function generateResetToken() {
  // Secure random token for password reset
  return crypto.randomBytes(32).toString('hex');
}

module.exports = { generateOtpCode, hashOtpCode, compareOtp, generateResetToken };
