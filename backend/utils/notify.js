const Notification = require('../models/Notification');

// Helper to create a notification for a user
const createNotification = async ({ user, type, message, link = '' }) => {
  try {
    await Notification.create({ user, type, message, link });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
};

module.exports = { createNotification };
