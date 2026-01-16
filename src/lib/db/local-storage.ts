// ============================================================================
// COGNITIVE OS — LOCAL STORAGE LAYER
// LocalStorage wrapper for settings and quick-access data
// ============================================================================

import type { UserSettings, UserProfile, LayoutPreset, CustomTheme } from '@/types';

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
  USER_SETTINGS: 'cognitive-os:settings',
  USER_PROFILE: 'cognitive-os:profile',
  LAYOUT_PRESETS: 'cognitive-os:layout-presets',
  CUSTOM_THEMES: 'cognitive-os:custom-themes',
  ACTIVE_MODE: 'cognitive-os:active-mode',
  SIDEBAR_STATE: 'cognitive-os:sidebar-state',
  LAST_VIEW: 'cognitive-os:last-view',
  COMMAND_HISTORY: 'cognitive-os:command-history',
} as const;

// ============================================================================
// GENERIC OPERATIONS
// ============================================================================

function safeGet<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    return JSON.parse(item) as T;
  } catch {
    return defaultValue;
  }
}

function safeSet<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save to localStorage: ${key}`, e);
  }
}

function safeRemove(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  customTheme: null,
  layoutPreset: 'default',
  density: 'comfortable',
  fontFamily: 'Inter',
  fontScale: 1,
  keyboardShortcuts: {
    'command-palette': 'mod+k',
    'new-task': 'mod+shift+t',
    'new-note': 'mod+shift+n',
    'search': 'mod+/',
    'toggle-sidebar': 'mod+b',
    'toggle-timer': 'mod+shift+s',
    'save': 'mod+s',
    'undo': 'mod+z',
    'redo': 'mod+shift+z',
  },
  panelConfig: {},
  modeConfigs: {},
  notifications: {
    enabled: true,
    timerAlerts: true,
    taskReminders: true,
    achievementAlerts: true,
    soundEnabled: true,
    volume: 0.7,
  },
  sidebarCollapsed: false,
  sidebarWidth: 280,
  showMetricsInTopbar: true,
  defaultView: 'planner',
};

export const DEFAULT_PROFILE: UserProfile = {
  id: 'user',
  displayName: 'User',
  totalXp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  streakLastDate: null,
  achievements: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ============================================================================
// SETTINGS
// ============================================================================

export function getSettings(): UserSettings {
  return safeGet(STORAGE_KEYS.USER_SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: UserSettings): void {
  safeSet(STORAGE_KEYS.USER_SETTINGS, settings);
}

export function updateSettings(partial: Partial<UserSettings>): UserSettings {
  const current = getSettings();
  const updated = { ...current, ...partial };
  saveSettings(updated);
  return updated;
}

export function resetSettings(): void {
  saveSettings(DEFAULT_SETTINGS);
}

// ============================================================================
// USER PROFILE
// ============================================================================

export function getProfile(): UserProfile {
  return safeGet(STORAGE_KEYS.USER_PROFILE, DEFAULT_PROFILE);
}

export function saveProfile(profile: UserProfile): void {
  safeSet(STORAGE_KEYS.USER_PROFILE, {
    ...profile,
    updatedAt: new Date().toISOString(),
  });
}

export function updateProfile(partial: Partial<UserProfile>): UserProfile {
  const current = getProfile();
  const updated = { ...current, ...partial, updatedAt: new Date().toISOString() };
  saveProfile(updated);
  return updated;
}

// ============================================================================
// LAYOUT PRESETS
// ============================================================================

export function getLayoutPresets(): LayoutPreset[] {
  return safeGet(STORAGE_KEYS.LAYOUT_PRESETS, []);
}

export function saveLayoutPreset(preset: LayoutPreset): void {
  const presets = getLayoutPresets();
  const existingIndex = presets.findIndex(p => p.id === preset.id);
  
  if (existingIndex >= 0) {
    presets[existingIndex] = preset;
  } else {
    presets.push(preset);
  }
  
  safeSet(STORAGE_KEYS.LAYOUT_PRESETS, presets);
}

export function deleteLayoutPreset(id: string): void {
  const presets = getLayoutPresets().filter(p => p.id !== id);
  safeSet(STORAGE_KEYS.LAYOUT_PRESETS, presets);
}

// ============================================================================
// CUSTOM THEMES
// ============================================================================

export function getCustomThemes(): CustomTheme[] {
  return safeGet(STORAGE_KEYS.CUSTOM_THEMES, []);
}

export function saveCustomTheme(theme: CustomTheme): void {
  const themes = getCustomThemes();
  const existingIndex = themes.findIndex(t => t.id === theme.id);
  
  if (existingIndex >= 0) {
    themes[existingIndex] = theme;
  } else {
    themes.push(theme);
  }
  
  safeSet(STORAGE_KEYS.CUSTOM_THEMES, themes);
}

export function deleteCustomTheme(id: string): void {
  const themes = getCustomThemes().filter(t => t.id !== id);
  safeSet(STORAGE_KEYS.CUSTOM_THEMES, themes);
}

// ============================================================================
// ACTIVE MODE
// ============================================================================

export function getActiveMode(): string {
  return safeGet(STORAGE_KEYS.ACTIVE_MODE, 'focus');
}

export function setActiveMode(modeId: string): void {
  safeSet(STORAGE_KEYS.ACTIVE_MODE, modeId);
}

// ============================================================================
// UI STATE
// ============================================================================

export function getSidebarState(): { collapsed: boolean; width: number } {
  return safeGet(STORAGE_KEYS.SIDEBAR_STATE, { collapsed: false, width: 280 });
}

export function setSidebarState(state: { collapsed: boolean; width: number }): void {
  safeSet(STORAGE_KEYS.SIDEBAR_STATE, state);
}

export function getLastView(): string {
  return safeGet(STORAGE_KEYS.LAST_VIEW, 'planner');
}

export function setLastView(view: string): void {
  safeSet(STORAGE_KEYS.LAST_VIEW, view);
}

// ============================================================================
// COMMAND HISTORY
// ============================================================================

export function getCommandHistory(): string[] {
  return safeGet(STORAGE_KEYS.COMMAND_HISTORY, []);
}

export function addToCommandHistory(command: string): void {
  const history = getCommandHistory();
  const filtered = history.filter(c => c !== command);
  filtered.unshift(command);
  safeSet(STORAGE_KEYS.COMMAND_HISTORY, filtered.slice(0, 50));
}

export function clearCommandHistory(): void {
  safeRemove(STORAGE_KEYS.COMMAND_HISTORY);
}

// ============================================================================
// CLEAR ALL
// ============================================================================

export function clearAllLocalStorage(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    safeRemove(key);
  });
}
