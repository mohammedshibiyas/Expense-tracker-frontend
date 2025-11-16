import React, { useState } from 'react';
import './Dashboard.scss';

import {
    Chip,
    LinearProgress,
    Card,
    CardContent,
    Typography,
    Box
} from '@mui/material';

import { DollarSign, TrendingUp, TrendingDown, Menu } from 'lucide-react';
import Sidebar from '../../Common/Sidebar/Sidebar';
import { useDispatch, useSelector } from "react-redux";
import { fetchExpenses, addExpense } from "../../../redux/slice/expenseSlice";
import { fetchCategories } from "../../../redux/slice/categorySlice";
import { fetchBudgets } from "../../../redux/slice/budgetSlice";



const Dashboard = () => {
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    });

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

    const handleAddExpense = async (newExpense) => {
        try {
            await dispatch(addExpense(newExpense)).unwrap();
            dispatch(fetchExpenses(selectedMonth));
            dispatch(fetchBudgets(selectedMonth));
        } catch (error) {
            console.error("Failed to add expense:", error);
        }
    };

    const toggleMobileSidebar = () => {
        setIsMobileOpen(!isMobileOpen);
    };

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

    const dynamicCategories = categories.map(cat => {
        const budgetObj = budgets.find(b => getCategoryId(b) === cat._id);
        const spent = calculateCategorySpent(cat._id);
        return {
            id: cat._id,
            name: cat.name,
            icon: cat.icon || "📌",
            color: cat.color || "#3b82f6",
            spent,
            budget: budgetObj ? budgetObj.limit : 0,
            expenses: expenses.filter(e => {
                const expenseCategoryId = typeof e.categoryId === 'object' 
                    ? e.categoryId._id 
                    : e.categoryId;
                return expenseCategoryId === cat._id;
            }).length
        };
    });

    const calculateStats = (spent, budget) => {
        const remaining = budget - spent;
        const percentage = budget > 0 ? (spent / budget) * 100 : 0;
        const isOverBudget = spent > budget;
        return { remaining, percentage, isOverBudget };
    };

    const totalSpent = dynamicCategories.reduce((sum, cat) => sum + cat.spent, 0);
    const totalBudget = dynamicCategories.reduce((sum, cat) => sum + cat.budget, 0);
    const totalRemaining = totalBudget - totalSpent;

    return (
        <div className='dashboardwrapper'>
            <div className="row">
                <div className="col-lg-3" style={{ width: "20%" }}>
                    <Sidebar
                        isMobileOpen={isMobileOpen}
                        toggleMobileSidebar={toggleMobileSidebar}
                        categories={categories}
                        budgets={budgets}
                        expenses={expenses}
                        onAddExpense={handleAddExpense}
                    />
                </div>

                {/* Mobile Toggle Button */}
                <button className="mobile-toggle-btn" onClick={toggleMobileSidebar}>
                    <Menu size={24} />
                </button>

                <div className="col-lg-9">
                    <div className="dashboard-content">
                        <div className="dashboard">
                            {/* Header Section */}
                            <div className="dashboard-header">
                                <div className="header-content">
                                    <h1 className="dashboard-title">Dashboard</h1>
                                    <input
                                        type="month"
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="date-input-filter"
                                    />
                                </div>
                            </div>

                            {/* Loading State */}
                            {(expenseLoading || budgetLoading) && (
                                <Box sx={{ width: '100%', my: 2 }}>
                                    <LinearProgress />
                                </Box>
                            )}

                            {/* Summary Cards */}
                            <div className="summary-section">
                                <Card className="summary-card" elevation={0}>
                                    <CardContent>
                                        <div className="summary-icon" style={{ backgroundColor: '#eff6ff' }}>
                                            <DollarSign size={24} color="#3b82f6" />
                                        </div>
                                        <Typography className="summary-label" variant="body2">
                                            Total Spent
                                        </Typography>
                                        <Typography className="summary-value" variant="h4">
                                            ₹{totalSpent.toFixed(2)}
                                        </Typography>
                                        <div className="summary-trend positive">
                                            <TrendingUp size={16} />
                                            <span>vs last month</span>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="summary-card" elevation={0}>
                                    <CardContent>
                                        <div className="summary-icon" style={{ backgroundColor: '#f0fdf4' }}>
                                            <DollarSign size={24} color="#10b981" />
                                        </div>
                                        <Typography className="summary-label" variant="body2">
                                            Total Budget
                                        </Typography>
                                        <Typography className="summary-value" variant="h4">
                                            ₹{totalBudget.toFixed(2)}
                                        </Typography>
                                        <div className="summary-trend neutral">
                                            <span>Monthly limit</span>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="summary-card" elevation={0}>
                                    <CardContent>
                                        <div className="summary-icon" style={{ backgroundColor: totalRemaining < 0 ? '#fef2f2' : '#f0fdf4' }}>
                                            <DollarSign size={24} color={totalRemaining < 0 ? '#ef4444' : '#10b981'} />
                                        </div>
                                        <Typography className="summary-label" variant="body2">
                                            Remaining
                                        </Typography>
                                        <Typography
                                            className="summary-value"
                                            variant="h4"
                                            sx={{ color: totalRemaining < 0 ? '#ef4444' : '#1e293b' }}
                                        >
                                            ₹{Math.abs(totalRemaining).toFixed(2)}
                                        </Typography>
                                        <div className={`summary-trend ${totalRemaining < 0 ? 'negative' : 'positive'}`}>
                                            {totalRemaining < 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                                            <span>{totalRemaining < 0 ? 'Over budget' : 'Under budget'}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Category Cards Grid */}
                            <div className="categories-section">
                                <div className="section-header">
                                    <h2 className="section-title">Categories Overview</h2>
                                    <p className="section-subtitle">Track your spending across different categories</p>
                                </div>

                                <div className="category-grid">
                                    {dynamicCategories.map(category => {
                                        const stats = calculateStats(category.spent, category.budget);

                                        return (
                                            <Card key={category.id} className="category-card" elevation={0}>
                                                <CardContent>
                                                    {/* Card Header */}
                                                    <div className="category-card-header">
                                                        <div className="category-info">
                                                            <div
                                                                className="category-icon-box"
                                                                style={{ backgroundColor: `${category.color}20` }}
                                                            >
                                                                <span className="category-emoji">{category.icon}</span>
                                                            </div>
                                                            <div className="category-text">
                                                                <h3 className="category-name">{category.name}</h3>
                                                                <p className="category-expenses">{category.expenses} expenses</p>
                                                            </div>
                                                        </div>
                                                        {stats.isOverBudget && (
                                                            <Chip
                                                                label="OVER"
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: '#fee2e2',
                                                                    color: '#dc2626',
                                                                    fontWeight: 600,
                                                                    fontSize: '11px',
                                                                    height: '24px'
                                                                }}
                                                            />
                                                        )}
                                                    </div>

                                                    {/* Stats Grid */}
                                                    <div className="stats-grid">
                                                        <div className="stat-item">
                                                            <span className="stat-label">Spent</span>
                                                            <span className="stat-value">₹{category.spent.toFixed(2)}</span>
                                                        </div>
                                                        <div className="stat-item">
                                                            <span className="stat-label">Budget</span>
                                                            <span className="stat-value">₹{category.budget.toFixed(2)}</span>
                                                        </div>
                                                        <div className="stat-item full-width">
                                                            <span className="stat-label">Remaining</span>
                                                            <span
                                                                className={`stat-value ${stats.remaining < 0 ? 'negative' : ''}`}
                                                            >
                                                                ₹{Math.abs(stats.remaining).toFixed(2)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Progress Bar */}
                                                    <Box className="progress-section">
                                                        <LinearProgress
                                                            variant="determinate"
                                                            value={Math.min(stats.percentage, 100)}
                                                            sx={{
                                                                height: 8,
                                                                borderRadius: 4,
                                                                backgroundColor: '#e2e8f0',
                                                                '& .MuiLinearProgress-bar': {
                                                                    backgroundColor: stats.isOverBudget ? '#ef4444' : category.color,
                                                                    borderRadius: 4
                                                                }
                                                            }}
                                                        />
                                                        <div className="progress-text">
                                                            <span className={stats.isOverBudget ? 'over' : ''}>
                                                                {stats.percentage.toFixed(0)}%
                                                            </span>
                                                            <span className="progress-label">of budget used</span>
                                                        </div>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;