const Application = require('../models/Application');
const Notification = require('../models/Notification');

exports.exportCsv = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id }).sort('-applicationDate');
    const escapeCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const header = ['Company', 'Job title', 'Status', 'Work mode', 'Employment type', 'Application date', 'Deadline', 'Stipend', 'Currency'];
    const rows = applications.map((item) => [
      item.companyName,
      item.jobTitle,
      item.status,
      item.workMode,
      item.employmentType,
      item.applicationDate ? item.applicationDate.toISOString().slice(0, 10) : '',
      item.deadline ? item.deadline.toISOString().slice(0, 10) : '',
      item.stipend,
      item.currency
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="interntrack-applications.csv"');
    res.send(csv);
  } catch (error) { next(error); }
};

exports.list = async (req, res, next) => {
  try {
    const { search, status, workMode, employmentType, from, to, sort = '-applicationDate', page = 1, limit = 10 } = req.query;
    const query = { user: req.user._id };
    if (search) query.$or = [{ companyName: { $regex: search, $options: 'i' } }, { jobTitle: { $regex: search, $options: 'i' } }, { location: { $regex: search, $options: 'i' } }];
    if (status) query.status = status;
    if (workMode) query.workMode = workMode;
    if (employmentType) query.employmentType = employmentType;
    if (from || to) query.applicationDate = {};
    if (from) query.applicationDate.$gte = new Date(from);
    if (to) query.applicationDate.$lte = new Date(to);
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const [applications, total] = await Promise.all([
      Application.find(query).sort(sort).skip((pageNumber - 1) * pageSize).limit(pageSize),
      Application.countDocuments(query)
    ]);
    res.json({ success: true, applications, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
};

exports.getOne = async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, application });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const application = await Application.create({ ...req.body, user: req.user._id, statusHistory: [{ status: req.body.status || 'Wishlist', changedAt: new Date() }] });
    await Notification.create({ user: req.user._id, title: 'Application added', message: `${application.companyName} application was created.`, type: 'status', link: '/applications' });
    res.status(201).json({ success: true, application });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const existing = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!existing) return res.status(404).json({ success: false, message: 'Application not found' });
    const allowed = ['companyName', 'jobTitle', 'jobDescription', 'companyWebsite', 'applicationUrl', 'location', 'workMode', 'employmentType', 'requiredSkills', 'applicationDate', 'deadline', 'stipend', 'currency', 'status', 'notes'];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });
    const statusChanged = updates.status && updates.status !== existing.status;
    if (statusChanged) existing.statusHistory.push({ status: updates.status, changedAt: new Date() });
    Object.assign(existing, updates);
    await existing.save();
    if (statusChanged) await Notification.create({ user: req.user._id, title: 'Application status updated', message: `${existing.companyName} is now ${existing.status}.`, type: 'status', link: '/applications' });
    res.json({ success: true, application: existing });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, message: 'Application deleted' });
  } catch (error) { next(error); }
};
