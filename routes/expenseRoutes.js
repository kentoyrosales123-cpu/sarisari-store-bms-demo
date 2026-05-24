const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/expenseController');
const router = express.Router();
router.use(protect);
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').put(c.updateExpense).delete(c.deleteExpense);
module.exports = router;
