const Expense = require('../models/Expense');

exports.getExpenses = async (req, res) => {
  const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
  res.json(expenses);
};

exports.createExpense = async (req, res) => {
  try {
    const { title, category, amount, date, notes } = req.body;
    if (!title || !category || amount === undefined || !date) return res.status(400).json({ message: 'Please complete all required expense fields.' });
    const expense = await Expense.create({ user: req.user._id, title, category, amount, date, notes });
    res.status(201).json(expense);
  } catch (error) { res.status(500).json({ message: 'Failed to create expense.' }); }
};

exports.updateExpense = async (req, res) => {
  const expense = await Expense.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!expense) return res.status(404).json({ message: 'Expense not found.' });
  res.json(expense);
};

exports.deleteExpense = async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!expense) return res.status(404).json({ message: 'Expense not found.' });
  res.json({ message: 'Expense deleted successfully.' });
};
