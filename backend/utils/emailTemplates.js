function baseTemplate(content) {
  const styles = `
    body { font-family: Arial, sans-serif; background-color: #f5f7fb; margin: 0; padding: 0; }
    .container { max-width: 560px; margin: 24px auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e6e9f2; }
    .header { background: #2b6cb0; color: #ffffff; padding: 16px 24px; font-size: 18px; font-weight: bold; }
    .content { padding: 24px; color: #2d3748; font-size: 16px; line-height: 1.6; }
    .footer { padding: 16px 24px; color: #718096; font-size: 12px; border-top: 1px solid #edf2f7; }
    .code { font-size: 28px; letter-spacing: 6px; background: #f7fafc; padding: 12px 16px; border-radius: 8px; display: inline-block; border: 1px solid #e2e8f0; }
    a.button { display: inline-block; background: #2b6cb0; color: #ffffff !important; padding: 12px 20px; border-radius: 8px; text-decoration: none; }
  `;

  const appName = process.env.APP_NAME || 'My App';

  return `
  <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>${styles}</style>
    </head>
    <body>
      <div class="container">
        <div class="header">${appName}</div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</div>
      </div>
    </body>
  </html>`;
}

function registrationOtpEmail(otp) {
  const content = `
    <p>Xin chào,</p>
    <p>Mã xác thực của bạn là:</p>
    <div class="code">${otp}</div>
    <p>Mã có hiệu lực trong 10 phút.</p>
  `;
  return baseTemplate(content);
}

function forgotPasswordEmail(resetUrl) {
  const content = `
    <p>Xin chào,</p>
    <p>Click link để đặt lại mật khẩu:</p>
    <p><a class="button" href="${resetUrl}">Đặt lại mật khẩu</a></p>
    <p>Hoặc dán link sau vào trình duyệt:</p>
    <p><a href="${resetUrl}">${resetUrl}</a></p>
    <p>Link hết hạn sau 1 giờ.</p>
  `;
  return baseTemplate(content);
}

module.exports = { registrationOtpEmail, forgotPasswordEmail };
