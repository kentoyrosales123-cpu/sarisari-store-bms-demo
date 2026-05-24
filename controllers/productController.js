const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  const products = await Product.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(products);
};

exports.createProduct = async (req, res) => {
  try {
    const { name, category, buyingPrice, sellingPrice, stockQuantity, lowStockLimit } = req.body;
    if (!name || !category || buyingPrice === undefined || sellingPrice === undefined || stockQuantity === undefined || lowStockLimit === undefined) {
      return res.status(400).json({ message: 'Please complete all product fields.' });
    }
    const product = await Product.create({ user: req.user._id, name, category, buyingPrice, sellingPrice, stockQuantity, lowStockLimit });
    res.status(201).json(product);
  } catch (error) { res.status(500).json({ message: 'Failed to create product.' }); }
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json({ message: 'Product deleted successfully.' });
};
