import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

/**
 * Lazily-created singleton transporter so we only build it once.
 * Reads SMTP credentials from environment variables.
 */
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // true for 465, false for 587/STARTTLS
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return transporter;
}

/**
 * Reusable email-sending utility.
 *
 * Fails gracefully: email is a side-effect and must never break the
 * primary request flow (e.g. accepting an interest). Errors are logged
 * and `null` is returned instead of throwing.
 *
 * @param {Object} opts
 * @param {string} opts.to        - Recipient email
 * @param {string} opts.subject   - Email subject
 * @param {string} [opts.text]    - Plain-text body
 * @param {string} [opts.html]    - HTML body
 * @param {string} [opts.from]    - Override sender (defaults to EMAIL_FROM/SMTP_USER)
 * @returns {Promise<Object|null>} nodemailer info or null on failure
 */
export async function sendEmail({ to, subject, text, html, from }) {
  if (!to) {
    logger.warn('sendEmail skipped: no recipient provided');
    return null;
  }

  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    logger.warn('sendEmail skipped: SMTP credentials not configured');
    return null;
  }

  const mailOptions = {
    from: from || env.EMAIL_FROM || env.SMTP_USER,
    to,
    subject,
    text,
    html,
  };

  try {
    const info = await getTransporter().sendMail(mailOptions);
    logger.info(`Email sent to ${to} — "${subject}" (msgId: ${info.messageId})`);
    return info;
  } catch (error) {
    logger.error(`Email send failed to ${to}:`, error.message);
    return null;
  }
}
