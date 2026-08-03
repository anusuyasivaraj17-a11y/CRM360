const express = require("express");
const router = express.Router();

const {
  getPipeline,
  createLead,
  getLeadById,
  updateLead,
  deleteLead,
} = require("../controllers/leadController");

const { protect } = require("../middleware/auth");

router.use(protect);

// Pipeline
router.get("/pipeline", getPipeline);

// CRUD
router
  .route("/")
  .post(createLead);

router
  .route("/:id")
  .get(getLeadById)
  .put(updateLead)
  .delete(deleteLead);

module.exports = router;