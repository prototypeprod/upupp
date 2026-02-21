import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  frequency: string;
  daysOfWeek?: string;
  reminderTime?: string;
  motivation?: string;
  completedToday: boolean;
  isDue?: boolean;
}

interface HabitsState {
  items: Habit[];
  loading: boolean;
  error: string | null;
}

const initialState: HabitsState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchHabits = createAsyncThunk('habits/fetch', async (userId: string) => {
  const response = await fetch(`/api/habits?userId=${userId}`);
  return await response.json();
});

export const createHabit = createAsyncThunk('habits/create', async (habitData: any) => {
  const response = await fetch('/api/habits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(habitData),
  });
  if (!response.ok) throw new Error('Failed to create habit');
  return await response.json();
});

export const updateHabit = createAsyncThunk('habits/update', async ({ id, data }: { id: string, data: any }) => {
  const response = await fetch(`/api/habits/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update habit');
  return { id, ...data };
});

export const toggleHabit = createAsyncThunk('habits/toggle', async ({ id, date, note, mood }: { id: string, date: string, note?: string, mood?: string }) => {
  const response = await fetch(`/api/habits/${id}/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, note, mood }),
  });
  const data = await response.json();
  return { id, ...data };
});

const habitsSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHabits.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createHabit.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateHabit.fulfilled, (state, action) => {
        const index = state.items.findIndex(h => h.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...action.payload };
        }
      })
      .addCase(toggleHabit.fulfilled, (state, action) => {
        const habit = state.items.find(h => h.id === action.payload.id);
        if (habit) {
          habit.completedToday = action.payload.completed;
        }
      });
  },
});

export default habitsSlice.reducer;
