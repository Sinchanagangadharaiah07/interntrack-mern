const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  followUpDate: { type: Date, required: true },
  notes: { type: String, default: '' },
  action: { type: String, default: '' },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

followUpSchema.index({ user: 1, followUpDate: 1 });

module.exports = mongoose.model('FollowUp', followUpSchema);
