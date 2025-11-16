import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Chip,
  Typography,
  LinearProgress,
  Box
} from '@mui/material';
import { DollarSign, TrendingUp, TrendingDown, Menu } from 'lucide-react';
import './Report.scss';
import Sidebar from '../../Common/Sidebar/Sidebar';
import { useDispatch, useSelector } from "react-redux";
import { fetchExpenses } from "../../../redux/slice/expenseSlice";
import { fetchCategories } from "../../../redux/slice/categorySlice";
import { fetchBudgets } from "../../../redux/slice/budgetSlice";

const Reports = () => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  
  const [activeView, setActiveView] = useState('reports');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  const dispatch = useDispatch();
  const { expenses, loading: expenseLoading } = useSelector((state) => state.expense);
  const { categories } = useSelector((state) => state.category);
  const { budgets, loading: budgetLoading } = useSelector((state) => state.budget);

  React.useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBudgets(selectedMonth));
    dispatch(fetchExpenses(selectedMonth));
  }, [dispatch, selectedMonth]);

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Helper function to get categoryId as string
    const getCategoryId = (budget) => {
    if (!budget.categoryId) return null;
    return typeof budget.categoryId === 'object' 
      ? budget.categoryId._id 
      : budget.categoryId;
  };

  const calculateCategorySpent = (catId) => {
    return expenses
      .filter((e) => {
        const expenseCategoryId = typeof e.categoryId === 'object' 
          ? e.categoryId._id 
          : e.categoryId;
        return expenseCategoryId === catId;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  };

  // Build dynamic categories with real data
  const dynamicCategories = categories.map(cat => {
    const budgetObj = budgets.find(b => getCategoryId(b) === cat._id);
    const spent = calculateCategorySpent(cat._id);
    const expenseCount = expenses.filter(e => {
      const expenseCategoryId = typeof e.categoryId === 'object' 
        ? e.categoryId._id 
        : e.categoryId;
      return expenseCategoryId === cat._id;
    }).length;

    return {
      id: cat._id,
      name: cat.name,
      icon: cat.icon || "📌",
      color: cat.color || "#3b82f6",
      spent,
      budget: budgetObj ? budgetObj.limit : 0,
      expenseCount
    };
  });

  const totalSpent = dynamicCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const totalBudget = dynamicCategories.reduce((sum, cat) => sum + cat.budget, 0);
  const totalRemaining = totalBudget - totalSpent;
  const percentageUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Format month for display
  const formatMonthDisplay = (monthStr) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="reportWrapper">
      <div className="row">
        <div className="col-lg-3" style={{width:"20%"}}>
          <Sidebar
            activeView={activeView}
            setActiveView={setActiveView}
            isMobileOpen={isMobileOpen}
            toggleMobileSidebar={toggleMobileSidebar}
          />
        </div>

        {/* Mobile Toggle Button */}
        <button className="mobile-toggle-btn" onClick={toggleMobileSidebar}>
          <Menu size={24} />
        </button>

        <div className="col-lg-9">
          <div className="reports-page">
            <div className="reports-header">
              <div>
                <h1 className="page-title">Monthly Report</h1>
              </div>
              <input 
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="date-input-filter"
              />
            </div>

            {/* Loading State */}
            {(expenseLoading || budgetLoading) && (
              <Box sx={{ width: '100%', my: 2 }}>
                <LinearProgress />
              </Box>
            )}

            {/* Summary Cards */}
            <div className="report-summary">
              <Card className="report-summary-card" elevation={0}>
                <CardContent>
                  <div className="summary-icon-wrapper blue">
                    <DollarSign size={24} />
                  </div>
                  <Typography className="summary-card-label" variant="body2">
                    Total Spent
                  </Typography>
                  <Typography className="summary-card-value" variant="h4">
                    ₹{totalSpent.toFixed(2)}
                  </Typography>
                  <div className="summary-trend">
                    <TrendingUp size={16} />
                    <span>{percentageUsed.toFixed(0)}% of budget used</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="report-summary-card" elevation={0}>
                <CardContent>
                  <div className="summary-icon-wrapper green">
                    <DollarSign size={24} />
                  </div>
                  <Typography className="summary-card-label" variant="body2">
                    Total Budget
                  </Typography>
                  <Typography className="summary-card-value" variant="h4">
                    ₹{totalBudget.toFixed(2)}
                  </Typography>
                  <div className="summary-trend neutral">
                    <span>Monthly allocation</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="report-summary-card" elevation={0}>
                <CardContent>
                  <div className={`summary-icon-wrapper ${totalRemaining < 0 ? 'red' : 'green'}`}>
                    <DollarSign size={24} />
                  </div>
                  <Typography className="summary-card-label" variant="body2">
                    Remaining
                  </Typography>
                  <Typography 
                    className="summary-card-value" 
                    variant="h4"
                    sx={{ color: totalRemaining < 0 ? '#ef4444' : '#1e293b' }}
                  >
                    ₹{Math.abs(totalRemaining).toFixed(2)}
                  </Typography>
                  <div className={`summary-trend ${totalRemaining < 0 ? 'negative' : 'positive'}`}>
                    {totalRemaining < 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                    <span>{totalRemaining < 0 ? 'Over budget' : 'Within budget'}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Report Table */}
            <Card className="report-table-card" elevation={0}>
              <CardContent>
                <div className="table-header">
                  <div>
                    <h2 className="table-title">Category Breakdown</h2>
                    <p className="table-subtitle">Detailed spending analysis by category</p>
                  </div>
                </div>

                {dynamicCategories.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    <p>No categories found. Create some categories to see your report.</p>
                  </div>
                ) : (
                  <div className="report-table-wrapper">
                    <table className="report-table">
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Budget</th>
                          <th>Spent</th>
                          <th>Remaining</th>
                          <th>Progress</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dynamicCategories.map(category => {
                          const remaining = category.budget - category.spent;
                          const percentage = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
                          const isOver = remaining < 0;
                          
                          return (
                            <tr key={category.id}>
                              <td>
                                <div className="table-category">
                                  <div 
                                    className="table-category-icon" 
                                    style={{ backgroundColor: `${category.color}20` }}
                                  >
                                    {category.icon}
                                  </div>
                                  <div className="table-category-info">
                                    <span className="table-category-name">{category.name}</span>
                                    {/* <span className="table-category-count">
                                      {category.expenseCount} {category.expenseCount === 1 ? 'expense' : 'expenses'}
                                    </span> */}
                                  </div>
                                </div>
                              </td>
                              <td className="table-amount">₹{category.budget.toFixed(2)}</td>
                              <td className="table-amount spent">₹{category.spent.toFixed(2)}</td>
                              <td className={`table-amount ${isOver ? 'negative' : 'positive'}`}>
                                ₹{Math.abs(remaining).toFixed(2)}
                              </td>
                              <td>
                                <div className="progress-cell">
                                  <div className="progress-bar-small">
                                    <div 
                                      className={`progress-fill-small ${isOver ? 'over' : ''}`}
                                      style={{ 
                                        width: `${Math.min(percentage, 100)}%`,
                                        backgroundColor: isOver ? '#ef4444' : category.color
                                      }}
                                    />
                                  </div>
                                  <span className={`progress-percentage ${isOver ? 'over' : ''}`}>
                                    {percentage.toFixed(0)}%
                                  </span>
                                </div>
                              </td>
                              <td>
                                <Chip
                                  label={isOver ? 'Over Budget' : 'On Track'}
                                  size="small"
                                  sx={{
                                    backgroundColor: isOver ? '#fee2e2' : '#dcfce7',
                                    color: isOver ? '#dc2626' : '#16a34a',
                                    fontWeight: 600,
                                    fontSize: '12px'
                                  }}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="total-row">
                          <td>
                            <span className="total-label">Total</span>
                          </td>
                          <td className="table-amount total-value">₹{totalBudget.toFixed(2)}</td>
                          <td className="table-amount total-value">₹{totalSpent.toFixed(2)}</td>
                          <td className={`table-amount total-value ${totalRemaining < 0 ? 'negative' : 'positive'}`}>
                            ₹{Math.abs(totalRemaining).toFixed(2)}
                          </td>
                          <td>
                            <div className="progress-cell">
                              <div className="progress-bar-small">
                                <div 
                                  className={`progress-fill-small ${totalRemaining < 0 ? 'over' : ''}`}
                                  style={{ 
                                    width: `${Math.min(percentageUsed, 100)}%`,
                                    backgroundColor: totalRemaining < 0 ? '#ef4444' : '#3b82f6'
                                  }}
                                />
                              </div>
                              <span className={`progress-percentage ${totalRemaining < 0 ? 'over' : ''}`}>
                                {percentageUsed.toFixed(0)}%
                              </span>
                            </div>
                          </td>
                          <td>
                            <Chip
                              label={totalRemaining < 0 ? 'Over Budget' : 'Within Budget'}
                              size="small"
                              sx={{
                                backgroundColor: totalRemaining < 0 ? '#fee2e2' : '#dcfce7',
                                color: totalRemaining < 0 ? '#dc2626' : '#16a34a',
                                fontWeight: 600,
                                fontSize: '12px'
                              }}
                            />
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;