import React, { useState } from 'react';
import './Dashboard.scss';
import {
    Button,
    Chip,
    LinearProgress,
    Card,
    CardContent,
    Typography,
    Box
} from '@mui/material';
import { Plus, TrendingUp, TrendingDown, DollarSign, Menu } from 'lucide-react';
import Sidebar from '../../Common/Sidebar/Sidebar';

const Dashboard = () => {
    const [selectedMonth] = useState('November 2025');
    const [activeView, setActiveView] = useState('dashboard');
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const toggleMobileSidebar = () => {
        setIsMobileOpen(!isMobileOpen);
    };

    // Sample data
    const categories = [
        {
            id: 1,
            name: 'Housing',
            icon: '🏠',
            color: '#4f46e5',
            spent: 850,
            budget: 1000,
            expenses: 1
        },
        {
            id: 2,
            name: 'Food',
            icon: '🍔',
            color: '#10b981',
            spent: 420,
            budget: 500,
            expenses: 12
        },
        {
            id: 3,
            name: 'Transport',
            icon: '🚗',
            color: '#f59e0b',
            spent: 280,
            budget: 300,
            expenses: 8
        },
        {
            id: 4,
            name: 'Entertainment',
            icon: '🎮',
            color: '#ef4444',
            spent: 245,
            budget: 200,
            expenses: 6
        },
        {
            id: 5,
            name: 'Healthcare',
            icon: '🏥',
            color: '#8b5cf6',
            spent: 150,
            budget: 300,
            expenses: 2
        },
        {
            id: 6,
            name: 'Shopping',
            icon: '🛍️',
            color: '#06b6d4',
            spent: 380,
            budget: 400,
            expenses: 15
        }
    ];

    const calculateStats = (spent, budget) => {
        const remaining = budget - spent;
        const percentage = budget > 0 ? (spent / budget) * 100 : 0;
        const isOverBudget = spent > budget;
        return { remaining, percentage, isOverBudget };
    };

    const totalSpent = categories.reduce((sum, cat) => sum + cat.spent, 0);
    const totalBudget = categories.reduce((sum, cat) => sum + cat.budget, 0);
    const totalRemaining = totalBudget - totalSpent;

    return (
        <div className="dashboard-wrapper">
            <div className="row">
                <div className="col-lg-3 ">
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
                <div className="col-lg-9 left">
                    <div className="dashboard-content">
                        <div className="dashboard">
                            {/* Header Section */}
                            <div className="dashboard-header">
                                <div className="header-content">
                                    <h1 className="dashboard-title">Dashboard</h1>
                                    <p className="dashboard-subtitle">{selectedMonth}</p>
                                </div>
                                <Button
                                    variant="contained"
                                    startIcon={<Plus size={18} />}
                                    className="add-expense-btn"
                                    sx={{
                                        backgroundColor: '#3b82f6',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        padding: '10px 24px',
                                        borderRadius: '8px',
                                        '&:hover': {
                                            backgroundColor: '#2563eb'
                                        }
                                    }}
                                >
                                    Add Expense
                                </Button>
                            </div>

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
                                            ${totalSpent.toFixed(2)}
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
                                            ${totalBudget.toFixed(2)}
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
                                            ${Math.abs(totalRemaining).toFixed(2)}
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
                                    {categories.map(category => {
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
                                                            <span className="stat-value">${category.spent.toFixed(2)}</span>
                                                        </div>
                                                        <div className="stat-item">
                                                            <span className="stat-label">Budget</span>
                                                            <span className="stat-value">${category.budget.toFixed(2)}</span>
                                                        </div>
                                                        <div className="stat-item full-width">
                                                            <span className="stat-label">Remaining</span>
                                                            <span
                                                                className={`stat-value ${stats.remaining < 0 ? 'negative' : ''}`}
                                                            >
                                                                ${Math.abs(stats.remaining).toFixed(2)}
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




            {/* Main Content */}


            <style jsx>{`
                .dashboard-wrapper {
                    display: flex;
                    width: 100%;
                    min-height: 100vh;
                    background: red;
                }

                .dashboard-content {
                    flex: 1;
                    margin-left: 260px;

                    padding: 24px;
                    transition: margin-left 0.3s ease;
                }

                .mobile-toggle-btn {
                    display: none;
                }

                @media (max-width: 768px) {
                    .dashboard-content {
                        margin-left: 0;
                        padding: 70px 16px 16px 16px;
                    }

                    .mobile-toggle-btn {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                }
            `}</style>
        </div>
    );
};

export default Dashboard;