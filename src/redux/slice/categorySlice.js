import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import baseUrl from "../../Baseurl";


export const fetchCategories = createAsyncThunk(
    "category/fetchCategories",
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(`${baseUrl}/get-Allcategories`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.categories;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error fetching categories");
        }
    }
);

export const addCategory = createAsyncThunk(
    "category/addCategory",
    async (payload, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post(`${baseUrl}/add-categories`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return res.data.category;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error adding category");
        }
    }
);


export const updateCategory = createAsyncThunk(
    "category/updateCategory",
    async ({ id, updatedData }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.put(
                `${baseUrl}/update-categories/${id}`,
                updatedData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return res.data.category;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error updating category");
        }
    }
);


export const deleteCategory = createAsyncThunk(
    "category/deleteCategory",
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${baseUrl}/delete-categories/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Error deleting category");
        }
    }
);

const categorySlice = createSlice({
    name: "category",
    initialState: {
        categories: JSON.parse(localStorage.getItem("categories")) || [],
        loading: false,
        error: null
    },
    reducers: {},
   extraReducers: (builder) => {
    builder
        // Fetch Categories
        .addCase(fetchCategories.pending, (state) => {
            state.loading = true;
        })
        .addCase(fetchCategories.fulfilled, (state, action) => {
            state.loading = false;
            state.categories = action.payload;

            // Save to localStorage
            localStorage.setItem("categories", JSON.stringify(state.categories));
        })
        .addCase(fetchCategories.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })

        // Add Category
        .addCase(addCategory.fulfilled, (state, action) => {
            state.categories.unshift(action.payload);
            localStorage.setItem("categories", JSON.stringify(state.categories));
        })

        // Update Category
        .addCase(updateCategory.fulfilled, (state, action) => {
            state.categories = state.categories.map((cat) =>
                cat._id === action.payload._id ? action.payload : cat
            );
            localStorage.setItem("categories", JSON.stringify(state.categories));
        })

        // Delete Category
        .addCase(deleteCategory.fulfilled, (state, action) => {
            state.categories = state.categories.filter(
                (cat) => cat._id !== action.payload
            );
            localStorage.setItem("categories", JSON.stringify(state.categories));
        });
}

});

export default categorySlice.reducer;
