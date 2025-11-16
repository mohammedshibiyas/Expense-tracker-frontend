import React, { useState } from 'react';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  IconButton
} from '@mui/material';
import { X, DollarSign,Calendar, FileText, Tag } from 'lucide-react';
import './AddExpenseModal.scss';

const AddExpenseModal = ({ 
  open, 
  onClose, 
  categories = [], 
  budgets = [], 
  expenses = [], 
  onAddExpense 
}) => {
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });
  
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Helper to get categoryId as string
      const getCategoryId = (budget) => {
    if (!budget.categoryId) return null;
    return typeof budget.categoryId === 'object' 
      ? budget.categoryId._id 
      : budget.categoryId;
  };

  const calculateBudgetStatus = (categoryId, newAmount) => {
    const category = categories.find(c => c._id === categoryId);
    const budget = budgets.find(b => getCategoryId(b) === categoryId);
    
    if (!budget) return { isOverBudget: false, spent: 0, limit: 0, remaining: 0 };

    const categoryExpenses = expenses.filter(e => {
      const expenseCategoryId = typeof e.categoryId === 'object' 
        ? e.categoryId._id 
        : e.categoryId;
      return expenseCategoryId === categoryId;
    });
    
    const currentSpent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalSpent = currentSpent + parseFloat(newAmount);
    const remaining = budget.limit - totalSpent;

    return {
      isOverBudget: totalSpent > budget.limit,
      spent: totalSpent,
      limit: budget.limit,
      remaining,
      categoryName: category?.name
    };
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.category) {
      setSnackbar({
        open: true,
        message: 'Please select a category',
        severity: 'error'
      });
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setSnackbar({
        open: true,
        message: 'Please enter a valid amount',
        severity: 'error'
      });
      return;
    }

    // Calculate budget status
    const budgetStatus = calculateBudgetStatus(formData.category, formData.amount);

    // Create expense object matching backend schema
    const newExpense = {
      categoryId: formData.category,
      amount: parseFloat(formData.amount),
      date: formData.date,
      description: formData.description || ''
    };

    try {
      // Add expense (this will call the async thunk)
      await onAddExpense(newExpense);

      // Show appropriate message
      if (budgetStatus.isOverBudget) {
        setSnackbar({
          open: true,
          message: `⚠️ Over Budget! You've exceeded ${budgetStatus.categoryName} budget by $${Math.abs(budgetStatus.remaining).toFixed(2)}`,
          severity: 'warning'
        });
      } else {
        setSnackbar({
          open: true,
          message: `✓ Expense Added! $${budgetStatus.remaining.toFixed(2)} remaining in ${budgetStatus.categoryName}`,
          severity: 'success'
        });
      }

      // Reset form and close after delay
      setTimeout(() => {
        setFormData({
          category: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          description: ''
        });
        onClose();
      }, 1500);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to add expense. Please try again.',
        severity: 'error'
      });
    }
  };

  const handleClose = () => {
    setFormData({
      category: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    onClose();
  };

  const selectedCategory = categories.find(c => c._id === formData.category);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          className: 'expense-modal'
        }}
      >
        <DialogTitle className="expense-modal-header">
          <div className="modal-title-wrapper">
            <div className="modal-icon">
              <DollarSign size={24} />
            </div>
            <div>
              <h3 className="modal-title">Add New Expense</h3>
              <p className="modal-subtitle">Track your spending and manage your budget</p>
            </div>
          </div>
          <IconButton
            onClick={handleClose}
            className="close-button"
            size="small"
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent className="expense-modal-content">
          {/* Category Selection */}
          <div className="form-field">
            <label className="field-label">
              <Tag size={16} />
              <span>Category</span>
              <span className="required">*</span>
            </label>
            <FormControl fullWidth>
              <Select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                displayEmpty
                className="category-select"
              >
                <MenuItem value="" disabled>
                  <span className="placeholder-text">Select a category</span>
                </MenuItem>
                {categories.map(category => (
                  <MenuItem key={category._id} value={category._id}>
                    <div className="category-option">
                      <div 
                        className="category-option-icon"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        {category.icon}
                      </div>
                      <span>{category.name}</span>
                    </div>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          {/* Selected Category Preview */}
          {selectedCategory && (
            <div className="category-preview">
              <div 
                className="category-preview-icon"
                style={{ backgroundColor: `${selectedCategory.color}20` }}
              >
                {selectedCategory.icon}
              </div>
              <div className="category-preview-info">
                <span className="category-preview-name">{selectedCategory.name}</span>
                {budgets.find(b => getCategoryId(b) === selectedCategory._id) && (
                  <span className="category-preview-budget">
                    Budget: ${budgets.find(b => getCategoryId(b) === selectedCategory._id).limit.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Amount Field */}
          <div className="form-field">
            <label className="field-label">
              <DollarSign size={16} />
              <span>Amount</span>
              <span className="required">*</span>
            </label>
            <TextField
              fullWidth
              type="number"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              InputProps={{
                startAdornment: <span className="currency-prefix">$</span>
              }}
              inputProps={{
                min: 0,
                step: 0.01
              }}
              className="amount-input"
            />
          </div>

          {/* Date Field */}
          <div className="form-field">
            <label className="field-label">
              <Calendar size={16} />
              <span>Date</span>
              <span className="required">*</span>
            </label>
            <TextField
              fullWidth
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              InputLabelProps={{ shrink: true }}
              className="date-input"
            />
          </div>

       

          {/* Budget Preview */}
          {formData.category && formData.amount && parseFloat(formData.amount) > 0 && (
            <div className="budget-preview">
              {(() => {
                const status = calculateBudgetStatus(formData.category, formData.amount);
                return (
                  <>
                    <div className="budget-preview-header">
                      <span className="budget-preview-title">Budget Impact</span>
                      <span className={`budget-status ${status.isOverBudget ? 'over' : 'within'}`}>
                        {status.isOverBudget ? '⚠️ Over Budget' : '✓ Within Budget'}
                      </span>
                    </div>
                    <div className="budget-preview-details">
                      <div className="budget-detail-item">
                        <span className="detail-label">New Total</span>
                        <span className="detail-value">${status.spent.toFixed(2)}</span>
                      </div>
                      <div className="budget-detail-item">
                        <span className="detail-label">Budget Limit</span>
                        <span className="detail-value">${status.limit.toFixed(2)}</span>
                      </div>
                      <div className="budget-detail-item">
                        <span className="detail-label">Remaining</span>
                        <span className={`detail-value ${status.isOverBudget ? 'negative' : 'positive'}`}>
                          ${Math.abs(status.remaining).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </DialogContent>

        <DialogActions className="expense-modal-actions">
          <Button
            onClick={handleClose}
            className="cancel-btn"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            className="submit-btn"
          >
            Add Expense
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AddExpenseModal;