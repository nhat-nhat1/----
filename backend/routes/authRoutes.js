const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const { resendOtpLimiter, forgotPasswordLimiter } = require('../middleware/rateLimit');

router.post('/register', authCtrl.register);
router.post('/verify-otp', authCtrl.verifyOtp);
router.post('/resend-otp', resendOtpLimiter, authCtrl.resendOtp);
router.post('/login', authCtrl.login);
router.post('/forgot-password', forgotPasswordLimiter, authCtrl.forgotPassword);
router.get('/reset/:token', authCtrl.verifyResetToken);
router.post('/reset-password', authCtrl.resetPassword);

module.exports = router;
