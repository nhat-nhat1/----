const nodemailer = require('nodemailer');

// Create a reusable transporter, with safe fallbacks for development
function createTransporter() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_SERVICE } = process.env;

  if (EMAIL_SERVICE || EMAIL_HOST) {
    // Prefer explicit service or host if provided
    const transporter = nodemailer.createTransport(
      EMAIL_SERVICE
        ? { service: EMAIL_SERVICE, auth: { user: EMAIL_USER, pass: EMAIL_PASS } }
        : {
            host: EMAIL_HOST,
            port: EMAIL_PORT ? Number(EMAIL_PORT) : 587,
            secure: false,
            auth: EMAIL_USER && EMAIL_PASS ? { user: EMAIL_USER, pass: EMAIL_PASS } : undefined,
          }
    );
    return transporter;
  }

  // Fallback: JSON transport (prints message as JSON; useful in dev/testing)
  return nodemailer.createTransport({ jsonTransport: true });
}

const transporter = createTransporter();

async function sendEmail({ to, subject, html }) {
  const fromName = process.env.APP_NAME || 'My App';
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@example.com';
  const from = `${fromName} <${fromAddress}>`;

  const info = await transporter.sendMail({ from, to, subject, html });

  if (process.env.NODE_ENV !== 'production') {
    // Log helpful details for local testing
    console.log('\n[EMAIL DEBUG]');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('HTML preview ->');
    console.log(html);
    if (info && info.messageId) console.log('MessageId:', info.messageId);
    console.log('[EMAIL DEBUG END]\n');
  }

  return info;
}

module.exports = { sendEmail };
