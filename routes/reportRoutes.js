const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const c = require("../controllers/reportController");

const router = express.Router();

router.use(protect);

router.get("/dashboard", c.dashboard);
router.get("/daily", c.daily);
router.get("/monthly", c.monthly);
router.get("/export-csv", c.exportCsv);
router.get("/export-xlsx", c.exportExcelReport);

module.exports = router;
