const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/saleController');
const router = express.Router();
router.use(protect);
router.get('/', c.getSales);
router.post('/', c.createSale);
router.get('/today', c.getTodaySales);
module.exports = router;
