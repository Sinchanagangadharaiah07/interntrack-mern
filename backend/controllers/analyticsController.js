const Application = require('../models/Application');
const Interview = require('../models/Interview');

exports.dashboard = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id });
    const now = new Date();
    const statusCounts = Object.fromEntries(['Wishlist', 'Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected', 'Withdrawn'].map((status) => [status, 0]));
    applications.forEach((item) => { statusCounts[item.status] = (statusCounts[item.status] || 0) + 1; });
    const interviews = await Interview.find({ user: req.user._id, date: { $gte: now }, status: 'Upcoming' }).sort({ date: 1, time: 1 }).limit(5);
    res.json({
      success: true,
      summary: { total: applications.length, ...statusCounts, scheduledInterviews: statusCounts['Interview Scheduled'] },
      statusCounts,
      interviews,
      recent: applications.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5)
    });
  } catch (error) { next(error); }
};

exports.monthly = async (req, res, next) => {
  try {
    const rows = await Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    res.json({ success: true, data: rows.map((row) => ({ month: `${row._id.year}-${String(row._id.month).padStart(2, '0')}`, count: row.count })) });
  } catch (error) { next(error); }
};

exports.status = async (req, res, next) => {
  try {
    const [status, workMode, companies] = await Promise.all([
      Application.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$workMode', count: { $sum: 1 } } }]),
      Application.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$companyName', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }])
    ]);
    res.json({ success: true, status, workMode, companies });
  } catch (error) { next(error); }
};
