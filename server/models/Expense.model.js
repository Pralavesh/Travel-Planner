import mongoose from 'mongoose';

const splitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paid: {
    type: Boolean,
    default: false
  }
}, { _id: true });

const expenseSchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0
  },
  category: {
    type: String,
    enum: ['accommodation', 'food', 'transport', 'activity', 'shopping', 'other'],
    default: 'other'
  },
  date: {
    type: Date,
    default: Date.now
  },
  splits: [splitSchema]
}, {
  timestamps: true
});

export default mongoose.model('Expense', expenseSchema);


