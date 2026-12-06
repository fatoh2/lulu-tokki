import { useSyncExternalStore } from 'react';

// A tiny shared store for the two overlays any card can open:
// the cart drawer and the quick view.
let state = { drawer: false, quick: null };
const subs = new Set();
const emit = () => subs.forEach(fn => fn());
const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };

export function setCartDrawer(open) { state = { ...state, drawer: open }; emit(); }
export function openQuickView(product) { state = { ...state, quick: product }; emit(); }
export function closeQuickView() { state = { ...state, quick: null }; emit(); }

export function useCartDrawerOpen() {
  return useSyncExternalStore(subscribe, () => state.drawer);
}
export function useQuickView() {
  return useSyncExternalStore(subscribe, () => state.quick);
}
