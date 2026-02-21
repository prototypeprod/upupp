import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { toggleHabit } from './habitsSlice';

interface User {
  id: string;
  email: string;
  displayName: string;
  isPremium: boolean;
  maxHabits: number;
  dailyAIMessages: number;
  aiMessagesUsedToday: number;
  xp?: number;
  level?: number;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
};

export const loginUser = createAsyncThunk('auth/login', async (email: string) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return await response.json();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      })
      // Handle Gamification Updates from Habit Toggle
      .addCase(toggleHabit.fulfilled, (state, action) => {
        if (state.user && action.payload.currentXp !== undefined) {
          state.user.xp = action.payload.currentXp;
          state.user.level = action.payload.newLevel;
        }
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
