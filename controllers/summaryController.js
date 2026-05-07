const Transaction = require('../models/Transaction');

const getMonthlySummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = Number(month) || new Date().getMonth() + 1;
    const y = Number(year) || new Date().getFullYear();

    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: start, $lte: end },
    });

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

    // Category breakdown for expenses
    const categoryMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

    const categoryBreakdown = Object.entries(categoryMap).map(([category, amount]) => ({ category, amount }));

    res.json({ totalIncome, totalExpense, balance: totalIncome - totalExpense, categoryBreakdown, month: m, year: y });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getLast6MonthsTrend = async (req, res) => {
  try {
    const results = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const txs = await Transaction.find({ user: req.user._id, date: { $gte: start, $lte: end } });
      const income = txs.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
      const expense = txs.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

      results.push({
        label: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        income,
        expense,
      });
    }

    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getMonthlySummary, getLast6MonthsTrend };
