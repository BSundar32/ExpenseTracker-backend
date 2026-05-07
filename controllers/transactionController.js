const Transaction = require('../models/Transaction');

const getTransactions = async (req, res) => {
  try {
    const { type, category, month, year } = req.query;
    const filter = { user: req.user._id };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }
    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json(transactions);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const addTransaction = async (req, res) => {
  try {
    const { type, category, amount, description, date } = req.body;
    const tx = await Transaction.create({ user: req.user._id, type, category, amount, description, date });
    res.status(201).json(tx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    Object.assign(tx, req.body);
    await tx.save();
    res.json(tx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getTransactions, addTransaction, updateTransaction, deleteTransaction };
