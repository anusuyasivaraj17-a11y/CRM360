const express = require('express');
const router = express.Router();
const {
  getLeads,
  getPipeline,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  convertLead,
  deleteLead,
} = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.get('/pipeline', getPipeline);

router.route('/')
  .get(getLeads)
  .post(createLead);

router.route('/:id')
  .get(getLeadById)
  .put(updateLead)
  .delete(authorize('admin', 'sales_manager'), deleteLead);

router.post('/:id/notes', addLeadNote);
router.post('/:id/convert', convertLead);

module.exports = router;
