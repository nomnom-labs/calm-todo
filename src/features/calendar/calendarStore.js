import { addWeeks } from "date-fns";
import { create } from "zustand";

function shiftDate({ currentDate, view }, amount) {
  return view === "week"
    ? addWeeks(currentDate, amount)
    : new Date(currentDate.getFullYear(), currentDate.getMonth() + amount, 1);
}

export const useCalendarStore = create((set) => ({
  currentDate: new Date(),
  view: "month",

  setView: (view) => set({ view }),

  // Move one month or one week, depending on the view
  next: () => set((state) => ({ currentDate: shiftDate(state, 1) })),
  prev: () => set((state) => ({ currentDate: shiftDate(state, -1) })),

  today: () =>
    set({
      currentDate: new Date(),
    }),
}));
