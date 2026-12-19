const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedAt: { type: Date, default: Date.now }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  companyName: { type: String, required: true, trim: true },
  jobTitle: { type: String, required: true, trim: true },
  jobDescription: { type: String, default: '' },
  companyWebsite: String,
  applicationUrl: String,
  location: String,
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'On-site' },
  employmentType: { type: String, enum: ['Internship', 'Full-time', 'Part-time', 'Contract'], default: 'Internship' },
  requiredSkills: [{ type: String, trim: true }],
  applicationDate: { type: Date, required: true, default: Date.now },
  deadline: Date,
  stipend: { type: Number, min: 0 },
  currency: { type: String, default: 'USD' },
  status: { type: String, enum: ['Wishlist', 'Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected', 'Withdrawn'], default: 'Wishlist' },
  notes: { type: String, default: '' },
  statusHistory: { type: [historySchema], default: [] }
}, { timestamps: true });

applicationSchema.index({ user: 1, companyName: 1, jobTitle: 1 });

module.exports = mongoose.model('Application', applicationSchema);
