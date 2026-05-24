const Product = require('../models/Product');
const Sale = require('../models/Sale');

const dayRange = (date = new Date()) => {
  const start = new Date(date); start.setHours(0,0,0,0);
  const end = new Date(date); end.setHours(23,59,59,999);
  return { start, end };
};

exports.getSales = async (req, res) => {
  const sales = await Sale.find({ user: req.user._id }).sort({ soldAt: -1 }).limit(200);
  res.json(sales);
};

exports.createSale = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity || Number(quantity) <= 0) return res.status(400).json({ message: 'Product and valid quantity are required.' });
    const product = await Product.findOne({ _id: productId, user: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (product.stockQuantity < Number(quantity)) return res.status(400).json({ message: 'Insufficient stock.' });
    const totalAmount = product.sellingPrice * Number(quantity);
    const profit = (product.sellingPrice - product.buyingPrice) * Number(quantity);
    const sale = await Sale.create({ user: req.user._id, product: product._id, productName: product.name, quantity, buyingPrice: product.buyingPrice, sellingPrice: product.sellingPrice, totalAmount, profit });
    product.stockQuantity -= Number(quantity);
    await product.save();
    res.status(201).json(sale);
  } catch (error) { res.status(500).json({ message: 'Failed to save sale.' }); }
};

exports.getTodaySales = async (req, res) => {
  const { start, end } = dayRange();
  const sales = await Sale.find({ user: req.user._id, soldAt: { $gte: start, $lte: end } }).sort({ soldAt: -1 });
  res.json(sales);
};
