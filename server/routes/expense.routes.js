import express from 'express';
import {
  createExpense,
  getTripExpenses,
  updateExpense,
  deleteExpense,
  getExpenseSummary
} from '../controllers/expense.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect); // All routes require authentication

router.post('/', createExpense);
router.get('/trip/:tripId', getTripExpenses);
router.get('/trip/:tripId/summary', getExpenseSummary);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;


