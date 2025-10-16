const rateLimit = require('express-rate-limit');

// OTP resend: 1 request per minute per IP
const resendOtpLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 1,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Vui lòng thử lại sau 1 phút' },
});

// Forgot password: 5 requests per hour per IP
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu, thử lại sau' },
});

module.exports = { resendOtpLimiter, forgotPasswordLimiter };
