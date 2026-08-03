const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer');
const Lead = require('../models/Lead');
const Task = require('../models/Task');

// @desc    Get dashboard summary stats
// @route   GET /api/dashboard
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const scopeQuery = {};
  const leadScopeQuery = {};
  const taskScopeQuery = {};

  // Sales executives only see their own scoped stats
  if (req.user.role === 'sales_executive') {
    scopeQuery.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
    leadScopeQuery.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
    taskScopeQuery.assignedTo = req.user._id;
  }

  const [
    totalCustomers,
    activeLeads,
    pendingTasks,
    closedDeals,
    leadsByStatus,
    tasksByStatus,
    recentLeads,
    upcomingTasks,
  ] = await Promise.all([
    Customer.countDocuments({ ...scopeQuery, isActive: true }),
    Lead.countDocuments({ ...leadScopeQuery, status: { $nin: ['Won', 'Lost'] } }),
    Task.countDocuments({ ...taskScopeQuery, status: { $ne: 'Completed' } }),
    Lead.countDocuments({ ...leadScopeQuery, status: 'Won' }),
    Lead.aggregate([
      { $match: leadScopeQuery },
      { $group: { _id: '$status', count: { $sum: 1 }, totalValue: { $sum: '$value' } } },
    ]),
    Task.aggregate([
      { $match: taskScopeQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Lead.find(leadScopeQuery).sort({ createdAt: -1 }).limit(5).populate('assignedTo', 'name'),
    Task.find({ ...taskScopeQuery, status: { $ne: 'Completed' } })
      .sort({ dueDate: 1 })
      .limit(5)
      .populate('assignedTo', 'name'),
  ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      activeLeads,
      pendingTasks,
      closedDeals,
      salesOverview: leadsByStatus,
      taskOverview: tasksByStatus,
      recentLeads,
      upcomingTasks,
    },
  });
});

module.exports = { getDashboardStats };
