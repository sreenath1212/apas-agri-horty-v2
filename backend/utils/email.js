// backend/utils/email.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // use STARTTLS
  requireTLS: true, // enforce STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // You might not need tls.rejectUnauthorized: false anymore with App Passwords,
  // but if you face issues, you can uncomment it for testing.
  // tls: {
  //     rejectUnauthorized: false
  // }
});

const sendEmail = async (to, subject, text, html) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM, // Use the new EMAIL_FROM format from .env
    to,
    subject,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    // Log more details about the error for debugging
    if (error.responseCode) {
      console.error(`SMTP Response Code: ${error.responseCode}`);
      console.error(`SMTP Response: ${error.response}`);
    }
    return false;
  }
};

module.exports = sendEmail;