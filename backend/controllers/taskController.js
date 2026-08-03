const asyncHandler = require('express-async-handler');
const Task = require('../models/Task');
const { createNotification } = require('../utils/notify');

// @desc    Get all tasks (filter by status, assignee, pagination)
// @route   GET /api/tasks?status=&page=&limit=
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  const query = {};
  if (req.user.role === 'sales_executive') {
    query.assignedTo = req.user._id;
  }
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [tasks, total] = await Promise.all([
    Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .populate('relatedLead', 'name status')
      .populate('relatedCustomer', 'name')
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(Number(limit)),
    Task.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: tasks.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    data: tasks,
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('assignedBy', 'name email')
    .populate('relatedLead', 'name status')
    .populate('relatedCustomer', 'name');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  res.json({ success: true, data: task });
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, dueDate, priority, assignedTo, relatedLead, relatedCustomer } = req.body;

  if (!title || !dueDate) {
    res.status(400);
    throw new Error('Title and due date are required');
  }

  const task = await Task.create({
    title,
    description,
    dueDate,
    priority,
    assignedTo: assignedTo || req.user._id,
    assignedBy: req.user._id,
    relatedLead: relatedLead || null,
    relatedCustomer: relatedCustomer || null,
  });

  if (assignedTo && String(assignedTo) !== String(req.user._id)) {
    await createNotification({
      user: assignedTo,
      type: 'task_assigned',
      message: `You have been assigned a new task: ${task.title}`,
      link: `/tasks/${task._id}`,
    });
  }

  res.status(201).json({ success: true, data: task });
});

// @desc    Update task (status, details)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const fields = ['title', 'description', 'dueDate', 'priority', 'status', 'assignedTo'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  if (req.body.status === 'Completed' && task.status !== 'Completed') {
    task.completedAt = new Date();
  }
  // allow marking completed explicitly via req.body.status assignment above

  const updated = await task.save();
  res.json({ success: true, data: updated });
});

// @desc    Mark task as completed
// @route   PUT /api/tasks/:id/complete
// @access  Private
const completeTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  task.status = 'Completed';
  task.completedAt = new Date();
  await task.save();
  res.json({ success: true, data: task });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted' });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, completeTask, deleteTask };
