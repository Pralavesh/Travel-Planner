import Expense from '../models/Expense.model.js';
import Trip from '../models/Trip.model.js';

export const createExpense = async (req, res) => {
  try {
    const { tripId, description, amount, category, date, splits } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if user is a member
    const isMember = trip.owner.toString() === req.user._id.toString() ||
                    trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // If splits not provided, split equally among all members
    let expenseSplits = splits;
    if (!expenseSplits || expenseSplits.length === 0) {
      const allMembers = [trip.owner, ...trip.members.filter(m => m.toString() !== trip.owner.toString())];
      const uniqueMembers = [...new Set(allMembers.map(m => m.toString()))];
      const splitAmount = amount / uniqueMembers.length;

      expenseSplits = uniqueMembers.map(memberId => ({
        user: memberId,
        amount: splitAmount,
        paid: false
      }));
    }

    const expense = await Expense.create({
      trip: tripId,
      paidBy: req.user._id,
      description,
      amount,
      category: category || 'other',
      date: date || new Date(),
      splits: expenseSplits
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate('paidBy', 'name email avatar')
      .populate('splits.user', 'name email avatar');

    const io = req.app.get('io');
    io.to(`trip-${tripId}`).emit('expense-added', populatedExpense);

    res.status(201).json(populatedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTripExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isMember = trip.owner.toString() === req.user._id.toString() ||
                    trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const expenses = await Expense.find({ trip: tripId })
      .populate('paidBy', 'name email avatar')
      .populate('splits.user', 'name email avatar')
      .sort({ date: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const trip = await Trip.findById(expense.trip);
    const isMember = trip.owner.toString() === req.user._id.toString() ||
                    trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('paidBy', 'name email avatar')
    .populate('splits.user', 'name email avatar');

    const io = req.app.get('io');
    io.to(`trip-${expense.trip}`).emit('expense-updated', updatedExpense);

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const trip = await Trip.findById(expense.trip);
    const isMember = trip.owner.toString() === req.user._id.toString() ||
                    trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Expense.findByIdAndDelete(req.params.id);

    const io = req.app.get('io');
    io.to(`trip-${expense.trip}`).emit('expense-deleted', req.params.id);

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getExpenseSummary = async (req, res) => {
  try {
    const { tripId } = req.params;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isMember = trip.owner.toString() === req.user._id.toString() ||
                    trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const expenses = await Expense.find({ trip: tripId });
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remainingBudget = trip.budget - totalSpent;

    // Calculate per-user totals
    const userTotals = {};
    expenses.forEach(expense => {
      expense.splits.forEach(split => {
        const userId = split.user.toString();
        if (!userTotals[userId]) {
          userTotals[userId] = 0;
        }
        userTotals[userId] += split.amount;
      });
    });

    res.json({
      totalSpent,
      remainingBudget,
      budget: trip.budget,
      userTotals,
      expenseCount: expenses.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


