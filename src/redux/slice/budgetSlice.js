import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import baseUrl from "../../Baseurl";

// ---------------------------------------------------
// FETCH BUDGETS FOR CURRENT MONTH
// ---------------------------------------------------
export const fetchBudgets = createAsyncThunk(
    "budget/fetchBudgets",
    async (month, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(`${baseUrl}/get-budgets?month=${month}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.budgets;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error fetching budgets");
        }
    }
);

// ---------------------------------------------------
// ADD / UPDATE BUDGET (UPSERT)
// ---------------------------------------------------
export const addOrUpdateBudget = createAsyncThunk(
    "budget/addOrUpdateBudget",
    async (payload, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post(`${baseUrl}/add-budget`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.budget;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error saving budget");
        }
    }
);

// ---------------------------------------------------
// DELETE BUDGET
// ---------------------------------------------------
export const deleteBudget = createAsyncThunk(
    "budget/deleteBudget",
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${baseUrl}/delete-budget/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error deleting budget");
        }
    }
);

// ---------------------------
// Load from localStorage
// ---------------------------
const loadFromLocal = () => {
    const data = localStorage.getItem("budgets");
    return data ? JSON.parse(data) : [];
};

const budgetSlice = createSlice({
    name: "budget",
    initialState: {
        budgets: loadFromLocal(),
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchBudgets.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchBudgets.fulfilled, (state, action) => {
                state.loading = false;
                state.budgets = action.payload;
                localStorage.setItem("budgets", JSON.stringify(state.budgets));
            })
            .addCase(fetchBudgets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ADD / UPDATE UPSERT
            .addCase(addOrUpdateBudget.fulfilled, (state, action) => {
                const newBudget = action.payload;

                // Helper to get categoryId as string
                const getCategoryId = (budget) => {
                    return typeof budget.categoryId === 'object' 
                        ? budget.categoryId._id 
                        : budget.categoryId;
                };

                const newCategoryId = getCategoryId(newBudget);

                const existingIndex = state.budgets.findIndex(
                    (b) => getCategoryId(b) === newCategoryId && b.month === newBudget.month
                );

                if (existingIndex !== -1) {
                    // Update existing budget
                    state.budgets[existingIndex] = newBudget;
                } else {
                    // Add new budget
                    state.budgets.push(newBudget);
                }

                localStorage.setItem("budgets", JSON.stringify(state.budgets));
            })

            // DELETE
            .addCase(deleteBudget.fulfilled, (state, action) => {
                state.budgets = state.budgets.filter((b) => b._id !== action.payload);
                localStorage.setItem("budgets", JSON.stringify(state.budgets));
            });
    }
});

export default budgetSlice.reducer;