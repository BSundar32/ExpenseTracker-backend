const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');

dotenv.config();

const categories = { expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment'], income: ['Salary', 'Freelance', 'Investment'] };

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  await User.deleteMany();
  await Transaction.deleteMany();
  await Budget.deleteMany();

  const user = await User.create({ name: 'Demo User', email: 'demo@expense.com', password: 'demo123' });
  console.log('User created: demo@expense.com / demo123');

  const now = new Date();
  const txs = [];

  for (let i = 0; i < 6; i++) {
    const month = now.getMonth() - i;
    const year = now.getFullYear() + (month < 0 ? -1 : 0);
    const m = ((month % 12) + 12) % 12;

    // income
    txs.push({ user: user._id, type: 'income', category: 'Salary', amount: 55000, description: 'Monthly salary', date: new Date(year, m, 1) });

    // expenses
    const expData = [
      { cat: 'Food', amt: 4500 }, { cat: 'Transport', amt: 1800 }, { cat: 'Bills', amt: 3200 },
      { cat: 'Shopping', amt: 2500 }, { cat: 'Entertainment', amt: 1200 }, { cat: 'Health', amt: 800 },
    ];
    expData.forEach(({ cat, amt }) => {
      txs.push({ user: user._id, type: 'expense', category: cat, amount: amt + Math.floor(Math.random() * 500), description: `${cat} expense`, date: new Date(year, m, Math.floor(Math.random() * 28) + 1) });
    });
  }

  await Transaction.insertMany(txs);
  console.log(`${txs.length} transactions seeded`);

  // Budgets for current month
  const budgets = [
    { category: 'Food', limit: 5000 }, { category: 'Transport', limit: 2000 },
    { category: 'Shopping', limit: 3000 }, { category: 'Entertainment', limit: 1500 },
  ];
  await Budget.insertMany(budgets.map(b => ({ ...b, user: user._id, month: now.getMonth() + 1, year: now.getFullYear() })));
  console.log('Budgets seeded');

  process.exit();
};

seed().catch(err => { console.error(err); process.exit(1); });
