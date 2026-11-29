'use client';

// What the background is doing. Components ask for a state; the highest priority request wins and
// the New York session is the floor. The renderer (components/market-sky.jsx) subscribes here.
import { useEffect, useId } from 'react';

export const THEME = { blue: '#18a9ff', navy: '#0a1c50', red: '#b80f34', mint: '#34dca2', slate: '#1c2336' };
const requests = new Map();
const listeners = new Set();
const rippleListeners = new Set();
let current = { state: 'blue', level: 0, calm: 0 };

function resolve() {
  let top = null;
  for (const r of requests.values()) if (!top || r.priority >= top.priority) top = r;
  const next = { state: 'blue', level: 0, calm: 0 };
  // calm comes from the page underneath, even while something above it changes the state
  for (const r of requests.values()) if (r.value.calm !== undefined) next.calm = Math.max(next.calm, r.value.calm);
  let state = null;
  for (const r of [...requests.values()].sort((a, b) => a.priority - b.priority)) { if (r.value.state) state = r.value.state; }
  next.state = state ?? 'blue';
  next.level = top?.value.level ?? 0;
  if (document.documentElement.dataset.sky !== next.state) document.documentElement.dataset.sky = next.state;
  if (next.state === current.state && next.level === current.level && next.calm === current.calm) return;
  current = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[current.state]);
  listeners.forEach(fn => fn(current));
}

export const getSky = () => current;
export function onSky(fn) { listeners.add(fn); fn(current); return () => listeners.delete(fn); }
export function onRipple(fn) { rippleListeners.add(fn); return () => rippleListeners.delete(fn); }
/** x and y in viewport fractions. */
export function ripple(x, y, strength = 0.5) { rippleListeners.forEach(fn => fn(x, y, strength)); }

export function setSky(key, value, priority = 0) { requests.set(key, { value, priority }); resolve(); }
export function clearSky(key) { if (requests.delete(key)) resolve(); }

/** Ask for a sky while `active`. value: { state?, level?, calm? } */
export function useSky(value, priority = 1, active = true) {
  const key = useId();
  const { state, level, calm } = value;
  useEffect(() => {
    if (!active) return undefined;
    setSky(key, { state, level, calm }, priority);
    return () => clearSky(key);
  }, [key, state, level, calm, priority, active]);
}
