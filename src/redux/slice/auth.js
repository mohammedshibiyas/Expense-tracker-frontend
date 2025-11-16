// src/store/slice/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import baseUrl from '../../Baseurl';

// Base URL - adjust according to your backend

// Async thunk for user signup
export const signupUser = createAsyncThunk(
    'auth/signupUser',
    async (userData, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${baseUrl}/signup`, {
                name: userData.name,
                email: userData.email,
                password: userData.password
            });
            return response.data;
        } catch (error) {
            if (error.response && error.response.data) {
                return rejectWithValue(error.response.data.message || error.response.data.error);
            }
            return rejectWithValue(error.message);
        }
    }
);

// Async thunk for user login
export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${baseUrl}/login`, {
                email: credentials.email,
                password: credentials.password
            });
            
            // Store token in localStorage
            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                
                // If remember me is checked, set expiration
                if (credentials.rememberMe) {
                    const expirationDate = new Date();
                    expirationDate.setDate(expirationDate.getDate() + 30);
                    localStorage.setItem('tokenExpiration', expirationDate.toISOString());
                }
            }
            
            return response.data;
        } catch (error) {
            if (error.response && error.response.data) {
                return rejectWithValue(error.response.data.message || error.response.data.error);
            }
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    user: null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,
    signupSuccess: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        // Logout
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            state.signupSuccess = false;
            localStorage.removeItem('token');
            localStorage.removeItem('userData');
            localStorage.removeItem('tokenExpiration');
        },
        
        // Clear Error
        clearError: (state) => {
            state.error = null;
        },
        
        // Clear Signup Success
        clearSignupSuccess: (state) => {
            state.signupSuccess = false;
        },
        
        // Set User
        setUser: (state, action) => {
            state.user = action.payload;
        }
    },
    extraReducers: (builder) => {
        // Signup reducers
        builder
            .addCase(signupUser.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.signupSuccess = false;
            })
            .addCase(signupUser.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.signupSuccess = true;
                // Optionally store user data from signup
                if (action.payload.user) {
                    state.user = action.payload.user;
                }
            })
            .addCase(signupUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Signup failed';
                state.signupSuccess = false;
            });

        // Login reducers
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.token = action.payload.token;
                state.error = null;
                
                // Store user data if provided
                if (action.payload.user) {
                    state.user = action.payload.user;
                    localStorage.setItem('userData', JSON.stringify(action.payload.user));
                }
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Login failed';
                state.isAuthenticated = false;
                state.token = null;
            });
    }
});

export const {
    logout,
    clearError,
    clearSignupSuccess,
    setUser
} = authSlice.actions;

export default authSlice.reducer;