import * as nodemailer from 'nodemailer';
import { config } from './validateEnv';

// Email configuration constants
export const EMAIL_SENDER = config.EMAIL_USER;
export const APP_NAME = config.APP_NAME;

/**
 * Create and configure nodemailer transporter
 * Uses custom SMTP for sending emails
 */
export const createTransporter = (): nodemailer.Transporter => {
  return nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465, // true for 465, false for other ports
    auth: {
      user: config.EMAIL_USER,
      pass: config.EMAIL_PASSWORD,
    },
  });
};