import React, { useState } from 'react';
import {
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Card,
    CardContent
} from '@mui/material';
import { DollarSign,Plus, Edit, Trash2, Menu } from 'lucide-react';
import './Settings.scss';
import Sidebar from '../../Common/Sidebar/Sidebar';
import { useDispatch, useSelector } from "react-redux";
import {
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory
} from "../../../redux/slice/categorySlice";
import {
    fetchBudgets,
    addOrUpdateBudget,
    deleteBudget
} from "../../../redux/slice/budgetSlice";
import { addExpense, fetchExpenses } from "../../../redux/slice/expenseSlice";


const Settings = () => {
    const [activeTab, setActiveTab] = useState('categories');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [budgetInputs, setBudgetInputs] = useState({});

    const { budgets } = useSelector((state) => state.budget);
    const getBudgetForCategory = (categoryId) => {
        return budgets.find(b => {
            if (b.categoryId?._id) {
                return b.categoryId._id === categoryId;
            }
            return b.categoryId === categoryId;
        });
    };

    const [categoryForm, setCategoryForm] = useState({
        name: '',
        color: '#4f46e5',
        icon: '📌'
    });
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const toggleMobileSidebar = () => {
        setIsMobileOpen(!isMobileOpen);
    };

    const dispatch = useDispatch();
    const { categories, loading } = useSelector((state) => state.category);

    React.useEffect(() => {
        dispatch(fetchCategories());
    }, []);

    React.useEffect(() => {
        const month = new Date().toISOString().slice(0, 7);
        dispatch(fetchBudgets(month));
    }, []);

    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

    const handleSaveCategory = () => {
        if (!categoryForm.name) return;

        if (editingCategory) {
            dispatch(updateCategory({
                id: editingCategory._id,
                updatedData: {
                    name: categoryForm.name,
                    color: categoryForm.color,
                    icon: '📌'
                }
            }));
        } else {
            dispatch(addCategory({
                name: categoryForm.name,
                color: categoryForm.color,
                icon: '📌'
            }));
        }

        setShowCategoryModal(false);
        setEditingCategory(null);
        setCategoryForm({ name: "", color: "#4f46e5", icon: "📌" });
    };

    const handleBudgetChange = (categoryId, value) => {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const budget = getBudgetForCategory(categoryId);

        const numValue = Number(value);

        // If user deletes the value → delete budget
        if (value === "" && budget?._id) {
            dispatch(deleteBudget(budget._id));
            return;
        }

        // Otherwise → create/update
        dispatch(addOrUpdateBudget({
            categoryId,
            month: currentMonth,
            limit: numValue
        }));
    };

    return (
        <div className="settingsWrapper">
            <div className="row">
                <div className="col-lg-3" style={{ width: "20%" }}>
                    <Sidebar
                        isMobileOpen={isMobileOpen}
                        toggleMobileSidebar={toggleMobileSidebar}
                        onAddExpense={() => { }}
                    />
                </div>

                {/* Mobile Toggle Button */}
                <button className="mobile-toggle-btn" onClick={toggleMobileSidebar}>
                    <Menu size={24} />
                </button>

                <div className="col-lg-9">
                    <div className="settings-page">
                        <div className="settings-header">
                            <h1 className="page-title">Settings</h1>
                            <p className="page-subtitle">Manage your categories and monthly budgets</p>
                        </div>

                        <div className="settings-tabs">
                            <button
                                className={`settings-tab ${activeTab === 'categories' ? 'active' : ''}`}
                                onClick={() => setActiveTab('categories')}
                            >
                                Categories
                            </button>
                            <button
                                className={`settings-tab ${activeTab === 'budgets' ? 'active' : ''}`}
                                onClick={() => setActiveTab('budgets')}
                            >
                                Monthly Budgets
                            </button>
                        </div>

                        {activeTab === 'categories' && (
                            <Card className="settings-card" elevation={0}>
                                <CardContent>
                                    <div className="card-header">
                                        <div>
                                            <h2 className="card-title">Manage Categories</h2>
                                            <p className="card-subtitle">Create and organize your expense categories</p>
                                        </div>
                                        <Button
                                            variant="contained"
                                            startIcon={<Plus size={18} />}
                                            onClick={() => setShowCategoryModal(true)}
                                            sx={{
                                                backgroundColor: '#3b82f6',
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                borderRadius: '8px',
                                                '&:hover': { backgroundColor: '#2563eb' }
                                            }}
                                        >
                                            Add Category
                                        </Button>
                                    </div>

                                    <div className="category-list">
                                        {categories.map(category => (
                                            <div key={category._id} className="category-item">
                                                <div className="category-item-info">
                                                    <div
                                                        className="category-item-icon"
                                                        style={{ backgroundColor: `${category.color}20` }}
                                                    >
                                                        <span>{category.icon || '📌'}</span>
                                                    </div>
                                                    <span className="category-item-name">{category.name}</span>
                                                </div>
                                                <div className="category-item-actions">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => {
                                                            setEditingCategory(category);
                                                            setCategoryForm({
                                                                name: category.name,
                                                                color: category.color,
                                                                icon: '📌'
                                                            });
                                                            setShowCategoryModal(true);
                                                        }}
                                                        sx={{ color: '#64748b' }}
                                                    >
                                                        <Edit size={18} />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => dispatch(deleteCategory(category._id))}
                                                        sx={{ color: '#ef4444' }}
                                                    >
                                                        <Trash2 size={18} />
                                                    </IconButton>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'budgets' && (
                            <Card className="settings-card" elevation={0}>
                                <CardContent>
                                    <div className="card-header">
                                        <div>
                                            <h2 className="card-title">Set Monthly Budgets</h2>
                                            <p className="card-subtitle">Define spending limits for each category</p>
                                        </div>
                                    </div>

                                    <div className="budget-list">
                                        {categories.map(category => {
                                            const budget = getBudgetForCategory(category._id || category.id);

                                            return (
                                                <div key={category._id} className="budget-item">
                                                    <div className="budget-item-info">
                                                        <div
                                                            className="category-item-icon"
                                                            style={{ backgroundColor: `${category.color}20` }}
                                                        >
                                                            <span>{category.icon || '📌'}</span>
                                                        </div>
                                                        <span className="category-item-name">{category.name}</span>
                                                    </div>
                                                    <TextField
                                                        type="number"
                                                        size="small"
                                                        value={budgetInputs[category._id || category.id] ?? budget?.limit ?? ""}
                                                        onChange={(e) => {
                                                            setBudgetInputs({
                                                                ...budgetInputs,
                                                                [category._id || category.id]: e.target.value
                                                            });
                                                        }}
                                                        onBlur={(e) => handleBudgetChange(category._id || category.id, e.target.value)}
                                                        placeholder="0.00"
                                                        InputProps={{
                                                            startAdornment: <span style={{ marginRight: 4, color: '#64748b' }}>₹</span>
                                                        }}
                                                        sx={{
                                                            width: { xs: '100px', sm: '120px', md: '150px' },
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                fontSize: { xs: '14px', sm: '16px' }
                                                            },
                                                            '& .MuiInputBase-input': {
                                                                padding: { xs: '6px 8px', sm: '8.5px 14px' }
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Category Modal */}
                        <Dialog
                            open={showCategoryModal}
                            onClose={() => {
                                setShowCategoryModal(false);
                                setEditingCategory(null);
                                setCategoryForm({ name: "", color: "#4f46e5", icon: "📌" });
                            }}
                            maxWidth="sm"
                            fullWidth
                            PaperProps={{
                                sx: { borderRadius: '16px' }
                            }}
                        >
                            <DialogTitle sx={{ fontSize: '20px', fontWeight: 600 }}>
                                {editingCategory ? 'Edit Category' : 'Add Category'}
                            </DialogTitle>
                            <DialogContent>
                                <TextField
                                    fullWidth
                                    margin="normal"
                                    label="Category Name"
                                    value={categoryForm.name}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '8px'
                                        }
                                    }}
                                />

                                {/* <div className="form-section">
                                    <label className="form-label">Color</label>
                                    <div className="color-picker">
                                        {colors.map(color => (
                                            <button
                                                key={color}
                                                className={`color-option ${categoryForm.color === color ? 'selected' : ''}`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => setCategoryForm({ ...categoryForm, color })}
                                            />
                                        ))}
                                    </div>
                                </div> */}

                                {/* <div className="form-section" style={{ marginTop: '16px' }}>
                                    <label className="form-label">Icon Preview</label>
                                    <div style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px',
                                        padding: '12px',
                                        background: '#f8fafc',
                                        borderRadius: '8px'
                                    }}>
                                        <div
                                            style={{
                                                width: '48px',
                                                height: '48px',
                                                borderRadius: '12px',
                                                backgroundColor: `${categoryForm.color}20`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '24px'
                                            }}
                                        >
                                            📌
                                        </div>
                                        <span style={{ color: '#64748b', fontSize: '14px' }}>
                                            Default icon will be used for all categories
                                        </span>
                                    </div>
                                </div> */}
                            </DialogContent>
                            <DialogActions sx={{ padding: '16px 24px' }}>
                                <Button
                                    onClick={() => {
                                        setShowCategoryModal(false);
                                        setEditingCategory(null);
                                        setCategoryForm({ name: "", color: "#4f46e5", icon: "📌" });
                                    }}
                                    sx={{ textTransform: 'none', color: '#64748b' }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={handleSaveCategory}
                                    sx={{
                                        backgroundColor: '#3b82f6',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        '&:hover': { backgroundColor: '#2563eb' }
                                    }}
                                >
                                    Save
                                </Button>
                            </DialogActions>
                        </Dialog>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;