/**
 * Theme Manager
 * design-system-starter · v1.0.0
 *
 * Usage:
 *   import { theme } from './js/theme.js'
 *   theme.toggle()
 *   theme.set('dark')
 *   theme.get() // → 'dark' | 'light'
 */

const STORAGE_KEY = 'ds-theme';
const ROOT        = document.documentElement;

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(t) {
  ROOT.setAttribute('data-theme', t);
  ROOT.classList.toggle('dark', t === 'dark');
}

export const theme = {
  /** Returns current active theme */
  get() {
    return ROOT.getAttribute('data-theme') || getSystemTheme();
  },

  /** Set theme explicitly: 'dark' | 'light' | 'system' */
  set(value) {
    const resolved = value === 'system' ? getSystemTheme() : value;
    localStorage.setItem(STORAGE_KEY, value);
    applyTheme(resolved);
    document.dispatchEvent(new CustomEvent('theme-change', { detail: { theme: resolved } }));
  },

  /** Toggle between dark and light */
  toggle() {
    this.set(this.get() === 'dark' ? 'light' : 'dark');
  },

  /** Initialize on page load (call once in <head> to prevent flash) */
  init() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'system' || !stored) {
      applyTheme(getSystemTheme());
    } else {
      applyTheme(stored);
    }

    // React to OS-level changes
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', (e) => {
        if (localStorage.getItem(STORAGE_KEY) === 'system') {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
  },
};

// Auto-init
theme.init();

// ── Toggle Button Helper ─────────────────────
/**
 * Attach theme toggle to any element:
 *   bindThemeToggle(document.getElementById('theme-btn'))
 */
export function bindThemeToggle(el) {
  if (!el) return;
  el.addEventListener('click', () => theme.toggle());

  document.addEventListener('theme-change', ({ detail }) => {
    el.setAttribute('aria-label', `Switch to ${detail.theme === 'dark' ? 'light' : 'dark'} theme`);
    el.dataset.currentTheme = detail.theme;
  });
}
