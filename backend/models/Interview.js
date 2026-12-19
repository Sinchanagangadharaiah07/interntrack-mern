const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  companyName: { type: String, required: true, trim: true },
  jobRole: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  interviewMode: { type: String, enum: ['Online', 'In-person', 'Phone'], default: 'Online' },
  meetingUrl: String,
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Upcoming', 'Completed', 'Cancelled', 'Rescheduled'], default: 'Upcoming' }
}, { timestamps: true });

interviewSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
