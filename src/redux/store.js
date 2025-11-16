// src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slice/auth';
import categoryReducer from './slice/categorySlice';
import budgetReducer from './slice/budgetSlice';
import expenseReducer from './slice/expenseSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    category: categoryReducer,
    budget: budgetReducer,
    expense: expenseReducer,


  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serializable check
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        // Ignore these field paths in all actions
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['items.dates'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;