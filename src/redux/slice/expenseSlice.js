import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import baseUrl from "../../Baseurl";

// GET EXPENSES
export const fetchExpenses = createAsyncThunk(
    "expense/fetchExpenses",
    async (month, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(`${baseUrl}/get-expenses?month=${month}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.expenses;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error fetching expenses");
        }
    }
);

// ADD EXPENSE
export const addExpense = createAsyncThunk(
    "expense/addExpense",
    async (payload, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post(`${baseUrl}/add-expense`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.expense;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error adding expense");
        }
    }
);

// DELETE EXPENSE
export const deleteExpense = createAsyncThunk(
    "expense/deleteExpense",
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${baseUrl}/delete-expense/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error deleting expense");
        }
    }
);

const expenseSlice = createSlice({
    name: "expense",
    initialState: {
        expenses: [],
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchExpenses.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchExpenses.fulfilled, (state, action) => {
                state.loading = false;
                state.expenses = action.payload;
            })
            .addCase(fetchExpenses.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(addExpense.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addExpense.fulfilled, (state, action) => {
                state.loading = false;
                state.expenses.unshift(action.payload);
            })
            .addCase(addExpense.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(deleteExpense.fulfilled, (state, action) => {
                state.expenses = state.expenses.filter((e) => e._id !== action.payload);
            });
    }
});

export default expenseSlice.reducer;