import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useTravelStore = create(persist((set) => ({
  saved: [],
  bookings: [],
  draft: null,
  dark: false,
  language: 'en',
  search: { destination: '', start: '', end: '', guests: 2 },
  toggleSaved: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
  setSearch: (search) => set({ search }),
  setDraft: (draft) => set({ draft }),
  setDark: (dark) => set({ dark }),
  setLanguage: (language) => set({ language }),
  addBooking: (booking) => set((s) => ({ bookings: [booking, ...s.bookings], draft: null })),
  cancelBooking: (id) => set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
}), { name: 'travelmate-v1' }));
