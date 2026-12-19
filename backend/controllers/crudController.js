const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const FollowUp = require('../models/FollowUp');
const Application = require('../models/Application');

const ownedApplication = async (applicationId, userId) => {
  if (!applicationId) return null;
  return Application.findOne({ _id: applicationId, user: userId });
};

exports.listInterviews = async (req, res, next) => {
  try { res.json({ success: true, interviews: await Interview.find({ user: req.user._id }).sort({ date: 1, time: 1 }) }); } catch (e) { next(e); }
};
exports.createInterview = async (req, res, next) => {
  try {
    if (req.body.application) {
      const application = await ownedApplication(req.body.application, req.user._id);
      if (!application) return res.status(400).json({ success: false, message: 'Invalid application reference' });
    }
    const interview = await Interview.create({ ...req.body, user: req.user._id });
    await Notification.create({ user: req.user._id, title: 'Interview scheduled', message: `${interview.companyName} interview was scheduled.`, type: 'interview', link: '/interviews' });
    res.status(201).json({ success: true, interview });
  } catch (e) { next(e); }
};
exports.updateInterview = async (req, res, next) => {
  try {
    if (req.body.application) {
      const application = await ownedApplication(req.body.application, req.user._id);
      if (!application) return res.status(400).json({ success: false, message: 'Invalid application reference' });
    }
    const allowed = ['application', 'companyName', 'jobRole', 'date', 'time', 'interviewMode', 'meetingUrl', 'notes', 'status'];
    const updates = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    const interview = await Interview.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (e) { next(e); }
};
exports.deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, message: 'Interview deleted' });
  } catch (e) { next(e); }
};

exports.listNotifications = async (req, res, next) => {
  try { res.json({ success: true, notifications: await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100) }); } catch (e) { next(e); }
};
exports.readNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, notification });
  } catch (e) { next(e); }
};
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, message: 'Notification deleted' });
  } catch (e) { next(e); }
};

exports.listFollowUps = async (req, res, next) => {
  try { res.json({ success: true, followups: await FollowUp.find({ user: req.user._id }).populate('application').sort({ followUpDate: 1 }) }); } catch (e) { next(e); }
};
exports.createFollowUp = async (req, res, next) => {
  try {
    if (req.body.application) {
      const application = await ownedApplication(req.body.application, req.user._id);
      if (!application) return res.status(400).json({ success: false, message: 'Invalid application reference' });
    }
    res.status(201).json({ success: true, followup: await FollowUp.create({ ...req.body, user: req.user._id }) });
  } catch (e) { next(e); }
};
exports.updateFollowUp = async (req, res, next) => {
  try {
    if (req.body.application) {
      const application = await ownedApplication(req.body.application, req.user._id);
      if (!application) return res.status(400).json({ success: false, message: 'Invalid application reference' });
    }
    const allowed = ['application', 'followUpDate', 'notes', 'action', 'completed'];
    const updates = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    const followup = await FollowUp.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
    if (!followup) return res.status(404).json({ success: false, message: 'Follow-up not found' });
    res.json({ success: true, followup });
  } catch (e) { next(e); }
};
exports.deleteFollowUp = async (req, res, next) => {
  try {
    await FollowUp.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Follow-up deleted' });
  } catch (e) { next(e); }
};
