import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notification",
  initialState: {
    message: null,
    description: null,
    type: null,
  },
  reducers: {
    showNotification: (state, action) => {
      const { type, message, description = null } = action.payload;
      state.type = type;
      state.message = message;
      state.description = description;
    },
    clearNotification: (state) => {
      state.type = null;
      state.message = null;
      state.description = null;
    },
  },
});

export const { showNotification, clearNotification } =
  notificationSlice.actions;

export default notificationSlice.reducer;
