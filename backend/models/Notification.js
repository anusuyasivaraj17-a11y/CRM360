const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['task_assigned', 'lead_updated', 'task_due', 'lead_assigned', 'general'],
      default: 'general',
    },
    message: { type: String, required: true },
    link: { type: String, default: '' }, // frontend route to navigate to
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
