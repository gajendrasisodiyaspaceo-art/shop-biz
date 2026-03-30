const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send failed:', error.message);
    return false;
  }
};

const sendVerificationPendingEmail = async (email, companyName) => {
  return sendEmail({
    to: email,
    subject: 'Registration Received - Pending Verification',
    html: `
      <h2>Welcome to B2B E-commerce Platform</h2>
      <p>Dear ${companyName},</p>
      <p>Your business registration has been received and is currently under review.</p>
      <p>You will be notified once your account has been verified by our admin team.</p>
      <p>Thank you for your patience.</p>
    `,
  });
};

const sendAccountApprovedEmail = async (email, companyName) => {
  return sendEmail({
    to: email,
    subject: 'Account Approved - Welcome!',
    html: `
      <h2>Account Approved</h2>
      <p>Dear ${companyName},</p>
      <p>Your business account has been verified and approved. You can now log in to the platform.</p>
      <p>Welcome aboard!</p>
    `,
  });
};

const sendAccountRejectedEmail = async (email, companyName, reason) => {
  return sendEmail({
    to: email,
    subject: 'Account Verification - Action Required',
    html: `
      <h2>Verification Update</h2>
      <p>Dear ${companyName},</p>
      <p>Unfortunately, your business account verification was not successful.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please review and resubmit your documents.</p>
    `,
  });
};

module.exports = {
  sendEmail,
  sendVerificationPendingEmail,
  sendAccountApprovedEmail,
  sendAccountRejectedEmail,
};
