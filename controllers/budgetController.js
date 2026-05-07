const Budget = require('../models/Budget');

const getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = { user: req.user._id };
    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);
    const budgets = await Budget.find(filter);
    res.json(budgets);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const setBudget = async (req, res) => {
  try {
    const { category, limit, month, year } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month, year },
      { limit },
      { upsert: true, new: true }
    );
    res.json(budget);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteBudget = async (req, res) => {
  try {
    await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Budget removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getBudgets, setBudget, deleteBudget };
