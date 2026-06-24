const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['project_invite', 'new_comment', 'task_assigned'] },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' } 
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);