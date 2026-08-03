const asyncHandler = require("express-async-handler");
const Lead = require("../models/Lead");

// @desc Get all leads grouped by status
// @route GET /api/leads/pipeline
// @access Private
const getPipeline = asyncHandler(async (req, res) => {
  const leads = await Lead.find()
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  const pipeline = {
    New: [],
    Contacted: [],
    Qualified: [],
    "Proposal Sent": [],
    Won: [],
    Lost: [],
  };

  leads.forEach((lead) => {
    pipeline[lead.status].push(lead);
  });

  res.json({
    success: true,
    data: pipeline,
  });
});

// @desc Create new lead
// @route POST /api/leads
// @access Private
const createLead = asyncHandler(async (req, res) => {
  const lead = await Lead.create({
    ...req.body,
    assignedTo: req.body.assignedTo || req.user._id,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: lead,
  });
});

// @desc Get single lead
// @route GET /api/leads/:id
// @access Private
const getLeadById = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  res.json({
    success: true,
    data: lead,
  });
});

// @desc Update lead
// @route PUT /api/leads/:id
// @access Private
const updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  Object.keys(req.body).forEach((key) => {
    lead[key] = req.body[key];
  });

  const updatedLead = await lead.save();

  res.json({
    success: true,
    data: updatedLead,
  });
});

// @desc Delete lead
// @route DELETE /api/leads/:id
// @access Private
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  await lead.deleteOne();

  res.json({
    success: true,
    message: "Lead deleted",
  });
});

module.exports = {
  getPipeline,
  createLead,
  getLeadById,
  updateLead,
  deleteLead,
};