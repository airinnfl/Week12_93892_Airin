import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notification",
  initialState: {
    success: 0,
    failed: 0,
  },
  reducers: {
    incrementSuccess: (state) => {
      state.success += 1;
    },
    incrementFailed: (state) => {
      state.failed += 1;
    },
  },
});

export const { incrementSuccess, incrementFailed } = notificationSlice.actions;

export default notificationSlice.reducer;
