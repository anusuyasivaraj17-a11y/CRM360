const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer');

// @desc    Get all customers (with search, filter, pagination)
// @route   GET /api/customers?search=&source=&page=&limit=
// @access  Private
const getCustomers = asyncHandler(async (req, res) => {
  const { search, source, page = 1, limit = 10 } = req.query;

  const query = { isActive: true };

  // Sales executives only see customers assigned to or created by them
  if (req.user.role === 'sales_executive') {
    query.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
  }

  if (search) {
    query.$text = { $search: search };
  }

  if (source) {
    query.source = source;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [customers, total] = await Promise.all([
    Customer.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Customer.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: customers.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    data: customers,
  });
});

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .populate('interactions.createdBy', 'name');

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  res.json({ success: true, data: customer });
});

// @desc    Create customer
// @route   POST /api/customers
// @access  Private
const createCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, company, address, tags, notes, source, assignedTo } = req.body;

  if (!name) {
    res.status(400);
    throw new Error('Customer name is required');
  }

  const customer = await Customer.create({
    name,
    email,
    phone,
    company,
    address,
    tags,
    notes,
    source,
    assignedTo: assignedTo || req.user._id,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: customer });
});

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  const fields = ['name', 'email', 'phone', 'company', 'address', 'tags', 'notes', 'source', 'assignedTo'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) customer[field] = req.body[field];
  });

  const updated = await customer.save();
  res.json({ success: true, data: updated });
});

// @desc    Delete customer (soft delete)
// @route   DELETE /api/customers/:id
// @access  Private (admin, sales_manager)
const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }
  customer.isActive = false;
  await customer.save();
  res.json({ success: true, message: 'Customer deleted' });
});

// @desc    Add an interaction/note to customer history
// @route   POST /api/customers/:id/interactions
// @access  Private
const addInteraction = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  const { type, description } = req.body;
  customer.interactions.unshift({
    type,
    description,
    createdBy: req.user._id,
  });

  await customer.save();
  res.status(201).json({ success: true, data: customer });
});

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addInteraction,
};
