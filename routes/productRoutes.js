const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/productController');
const router = express.Router();
router.use(protect);
router.route('/').get(c.getProducts).post(c.createProduct);
router.route('/:id').put(c.updateProduct).delete(c.deleteProduct);
module.exports = router;
