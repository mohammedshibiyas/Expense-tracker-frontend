import React, { useState, useEffect } from 'react';
import { IoMdTrendingUp } from "react-icons/io";

import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../../redux/slice/auth";
import { fetchExpenses, addExpense } from "../../../redux/slice/expenseSlice";
import { fetchCategories } from "../../../redux/slice/categorySlice";
import { fetchBudgets } from "../../../redux/slice/budgetSlice";

import {
  DollarSign,
  Settings,
  BarChart3,
  LogOut,
  TrendingUp,
  Plus
} from 'lucide-react';
import AddExpenseModal from '../../Themes/AddExpenseModal/AddExpenseModal';

const Sidebar = ({ isMobileOpen, toggleMobileSidebar }) => {
  const menuItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
    { id: 'reports', path: '/report', label: 'Reports', icon: <TrendingUp size={20} /> },
    { id: 'settings', path: '/settings', label: 'Settings', icon: <Settings size={20} /> }
  ];
  
  const [openLogoutModal, setOpenLogoutModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Get data from Redux store
  const { expenses, loading: expenseLoading } = useSelector((state) => state.expense);
  const { categories } = useSelector((state) => state.category);
  const { budgets, loading: budgetLoading } = useSelector((state) => state.budget);

  // Fetch data when component mounts or month changes
  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBudgets(selectedMonth));
    dispatch(fetchExpenses(selectedMonth));
  }, [dispatch, selectedMonth]);

  const handleLogout = () => {
    dispatch(logout());
    setOpenLogoutModal(false);
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleAddExpenseClick = () => {
    setShowExpenseModal(true);
    if (window.innerWidth < 768) toggleMobileSidebar();
  };

  const handleCloseExpenseModal = () => {
    setShowExpenseModal(false);
  };

  const handleAddExpense = async (newExpense) => {
    try {
      await dispatch(addExpense(newExpense)).unwrap();
      // Refresh the data after adding expense
      dispatch(fetchExpenses(selectedMonth));
      dispatch(fetchBudgets(selectedMonth));
      setShowExpenseModal(false);
    } catch (error) {
      console.error("Failed to add expense:", error);
    }
  };

  return (
    <>
      <Dialog
        open={openLogoutModal}
        onClose={() => setOpenLogoutModal(false)}
      >
        <DialogTitle>{"Logout Confirmation"}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to logout?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLogoutModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleLogout} color="error" variant="contained">
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      <div className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <IoMdTrendingUp size={28} className="logo-icon" />
          <h2>Budget Tracker</h2>
        </div>

        {/* Add Expense Button */}
        <div className="add-expense-section">
          <button className="add-expense-btn-sidebar" onClick={handleAddExpenseClick}>
            <Plus size={20} />
            <span>Add Expense</span>
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <Link
              to={item.path}
              key={item.id}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => {
                if (window.innerWidth < 768) toggleMobileSidebar();
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="nav-item logout"
            onClick={() => setOpenLogoutModal(true)}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {isMobileOpen && <div className="sidebar-overlay" onClick={toggleMobileSidebar} />}

      {/* Add Expense Modal */}
      <AddExpenseModal
        open={showExpenseModal}
        onClose={handleCloseExpenseModal}
        categories={categories}
        budgets={budgets}
        expenses={expenses}
        onAddExpense={handleAddExpense}
      />

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #f8fafc;
        }

        .sidebar {
          width: 260px;
          background: #1e293b;
          color: white;
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          left: 0;
          top: 0;
          z-index: 1000;
          transition: transform 0.3s ease;
        }

        .sidebar-header {
          padding: 24px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          color: #60a5fa;
        }

        .sidebar-header h2 {
          font-size: 18px;
          font-weight: 600;
          letter-spacing: -0.5px;
        }

        .add-expense-section {
          padding: 16px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .add-expense-btn-sidebar {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 16px;
          background: transparent;
          border: 2px solid #60a5fa;
          color: white;
          cursor: pointer;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .add-expense-btn-sidebar:hover {
          background: #2563eb;
          border: none;
          transform: translateY(-1px);
        }

        .add-expense-btn-sidebar:active {
          transform: translateY(0);
        }

        .sidebar-nav {
          flex: 1;
          padding: 20px 12px;
        }

        .nav-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: none;
          border: none;
          color: #cbd5e1;
          cursor: pointer;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 4px;
          transition: all 0.2s ease;
          text-align: left;
          text-decoration: none;
        }

        .nav-item:hover {
          background: rgba(255,255,255,0.1);
          color: white;
          text-decoration: none;
        }

        .nav-item.active {
          background: #3b82f6;
          color: white;
        }

        .nav-item.active:hover {
          background: #2563eb;
        }

        .sidebar-footer {
          padding: 12px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .logout {
          color: #f87171;
        }

        .logout:hover {
          background: rgba(248, 113, 113, 0.1);
          color: #ef4444;
        }

        .sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 999;
          display: none;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }

          .sidebar.mobile-open {
            transform: translateX(0);
          }

          .sidebar-overlay {
            display: block;
          }
        }

        .mobile-toggle-btn {
          display: none;
        }

        @media (max-width: 768px) {
          .mobile-toggle-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            position: fixed;
            top: 16px;
            left: 16px;
            z-index: 998;
            background: #3b82f6;
            color: white;
            border: none;
            width: 44px;
            height: 44px;
            padding: 0;
            border-radius: 12px;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
            transition: all 0.2s ease;
          }

          .mobile-toggle-btn:hover {
            background: #2563eb;
            transform: scale(1.05);
          }

          .mobile-toggle-btn:active {
            transform: scale(0.95);
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;