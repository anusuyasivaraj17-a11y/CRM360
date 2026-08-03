const asyncHandler = require('express-async-handler');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const { createNotification } = require('../utils/notify');

// @desc    Get all leads (search, filter by status, pagination)
// @route   GET /api/leads?search=&status=&page=&limit=
// @access  Private
const getLeads = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 10 } = req.query;

  const query = {};

  if (req.user.role === 'sales_executive') {
    query.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
  }

  if (search) query.$text = { $search: search };
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [leads, total] = await Promise.all([
    Lead.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Lead.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: leads.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    data: leads,
  });
});

// @desc    Get leads grouped by pipeline stage (for Kanban board)
// @route   GET /api/leads/pipeline
// @access  Private
const getPipeline = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user.role === 'sales_executive') {
    query.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
  }

  const stages = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];
  const leads = await Lead.find(query).populate('assignedTo', 'name email');

  const pipeline = {};
  stages.forEach((stage) => {
    pipeline[stage] = leads.filter((l) => l.status === stage);
  });

  res.json({ success: true, data: pipeline });
});

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .populate('notes.createdBy', 'name');

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  res.json({ success: true, data: lead });
});

// @desc    Create lead
// @route   POST /api/leads
// @access  Private
const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, company, value, source, assignedTo, followUpDate } = req.body;

  if (!name) {
    res.status(400);
    throw new Error('Lead name is required');
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    value,
    source,
    followUpDate,
    assignedTo: assignedTo || req.user._id,
    createdBy: req.user._id,
  });

  if (assignedTo && String(assignedTo) !== String(req.user._id)) {
    await createNotification({
      user: assignedTo,
      type: 'lead_assigned',
      message: `You have been assigned a new lead: ${lead.name}`,
      link: `/leads/${lead._id}`,
    });
  }

  res.status(201).json({ success: true, data: lead });
});

// @desc    Update lead (including status change through pipeline)
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  const previousAssignee = String(lead.assignedTo || '');
  const previousStatus = lead.status;

  const fields = ['name', 'email', 'phone', 'company', 'value', 'source', 'status', 'assignedTo', 'followUpDate'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) lead[field] = req.body[field];
  });

  const updated = await lead.save();

  // Notify on reassignment
  if (req.body.assignedTo && String(req.body.assignedTo) !== previousAssignee) {
    await createNotification({
      user: req.body.assignedTo,
      type: 'lead_assigned',
      message: `You have been assigned lead: ${lead.name}`,
      link: `/leads/${lead._id}`,
    });
  }

  // Notify assignee on status change
  if (req.body.status && req.body.status !== previousStatus && lead.assignedTo) {
    await createNotification({
      user: lead.assignedTo,
      type: 'lead_updated',
      message: `Lead "${lead.name}" status changed to ${lead.status}`,
      link: `/leads/${lead._id}`,
    });
  }

  res.json({ success: true, data: updated });
});

// @desc    Add note to lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addLeadNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  lead.notes.unshift({ text: req.body.text, createdBy: req.user._id });
  await lead.save();

  res.status(201).json({ success: true, data: lead });
});

// @desc    Convert lead into a customer
// @route   POST /api/leads/:id/convert
// @access  Private
const convertLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  if (lead.isConverted) {
    res.status(400);
    throw new Error('Lead has already been converted');
  }

  const customer = await Customer.create({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    source: 'lead_conversion',
    assignedTo: lead.assignedTo,
    createdBy: req.user._id,
    notes: `Converted from lead. ${lead.notes.map((n) => n.text).join(' | ')}`,
  });

  lead.isConverted = true;
  lead.convertedToCustomer = customer._id;
  lead.status = 'Won';
  await lead.save();

  res.status(201).json({ success: true, data: { lead, customer } });
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (admin, sales_manager)
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }
  await lead.deleteOne();
  res.json({ success: true, message: 'Lead deleted' });
});

module.exports = {
  getLeads,
  getPipeline,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  convertLead,
  deleteLead,
};
