const webpush = require('web-push');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const logger = require('../utils/logger');

let pushConfigured = false;
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:ops@aegis-command.org',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    pushConfigured = true;
  } catch (err) {
    logger.warn(`WebPush init skipped: ${err.message}`);
  }
}

let mailTransporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const sendBroadcastNotifications = async (alert) => {
  const results = { pushSent: 0, emailsSent: 0 };

  if (pushConfigured) {
    const subscribedUsers = await User.find({ pushSubscription: { $ne: null } });
    const payload = JSON.stringify({
      title: `AEGIS [${alert.severity.toUpperCase()}]: ${alert.title}`,
      body: alert.message,
      url: '/alerts',
    });

    await Promise.all(
      subscribedUsers.map(async (u) => {
        try {
          await webpush.sendNotification(u.pushSubscription, payload);
          results.pushSent += 1;
        } catch {
          // Ignore expired subscriptions
        }
      })
    );
  }

  if (mailTransporter && alert.severity === 'critical') {
    const users = await User.find({ banned: false }).select('email').limit(25);
    const emails = users.map((u) => u.email).filter(Boolean);
    if (emails.length) {
      try {
        await mailTransporter.sendMail({
          from: process.env.SMTP_FROM || 'ops@aegis-command.org',
          bcc: emails,
          subject: `[AEGIS CRITICAL ALERT] ${alert.title}`,
          text: `${alert.message}\n\nZone: ${alert.zoneName || 'All Sectors'}`,
        });
        results.emailsSent = emails.length;
      } catch (err) {
        logger.warn(`Email broadcast skipped: ${err.message}`);
      }
    }
  }

  return results;
};

module.exports = { sendBroadcastNotifications };
