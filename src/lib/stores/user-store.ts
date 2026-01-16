// ============================================================================
// COGNITIVE OS — USER STORE
// User profile, settings, XP, levels, streaks, achievements
// ============================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  UserProfile, 
  UserSettings, 
  Achievement, 
  ThemeId,
  LayoutDensity,
  NotificationSettings 
} from '@/types';
import { DEFAULT_SETTINGS, DEFAULT_PROFILE } from '@/lib/db/local-storage';
import { getLevelFromXP, getXPForNextLevel, getLevelProgress, getLevelTitle } from '@/lib/utils';

// ============================================================================
// ACHIEVEMENT DEFINITIONS
// ============================================================================

export const ACHIEVEMENT_DEFINITIONS: Omit<Achievement, 'unlockedAt' | 'progress'>[] = [
  // Focus achievements
  { id: 'first-session', type: 'focus', name: 'First Focus', description: 'Complete your first focus session', icon: 'play', rarity: 'common', target: 1, metadata: {} },
  { id: 'focus-10', type: 'focus', name: 'Getting Started', description: 'Complete 10 focus sessions', icon: 'target', rarity: 'common', target: 10, metadata: {} },
  { id: 'focus-50', type: 'focus', name: 'Focused Mind', description: 'Complete 50 focus sessions', icon: 'brain', rarity: 'uncommon', target: 50, metadata: {} },
  { id: 'focus-100', type: 'focus', name: 'Centurion', description: 'Complete 100 focus sessions', icon: 'award', rarity: 'rare', target: 100, metadata: {} },
  { id: 'focus-500', type: 'focus', name: 'Grandmaster', description: 'Complete 500 focus sessions', icon: 'crown', rarity: 'epic', target: 500, metadata: {} },
  
  // Streak achievements
  { id: 'streak-3', type: 'streak', name: 'On a Roll', description: 'Maintain a 3-day streak', icon: 'flame', rarity: 'common', target: 3, metadata: {} },
  { id: 'streak-7', type: 'streak', name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'zap', rarity: 'uncommon', target: 7, metadata: {} },
  { id: 'streak-30', type: 'streak', name: 'Monthly Master', description: 'Maintain a 30-day streak', icon: 'trophy', rarity: 'rare', target: 30, metadata: {} },
  { id: 'streak-100', type: 'streak', name: 'Unstoppable', description: 'Maintain a 100-day streak', icon: 'star', rarity: 'legendary', target: 100, metadata: {} },
  
  // Task achievements
  { id: 'tasks-10', type: 'tasks', name: 'Task Tackler', description: 'Complete 10 tasks', icon: 'check-circle', rarity: 'common', target: 10, metadata: {} },
  { id: 'tasks-100', type: 'tasks', name: 'Productivity Pro', description: 'Complete 100 tasks', icon: 'list', rarity: 'uncommon', target: 100, metadata: {} },
  { id: 'tasks-500', type: 'tasks', name: 'Task Terminator', description: 'Complete 500 tasks', icon: 'clipboard-check', rarity: 'rare', target: 500, metadata: {} },
  
  // Note achievements
  { id: 'notes-10', type: 'notes', name: 'Note Taker', description: 'Create 10 notes', icon: 'file-text', rarity: 'common', target: 10, metadata: {} },
  { id: 'notes-100', type: 'notes', name: 'Knowledge Builder', description: 'Create 100 notes', icon: 'book', rarity: 'uncommon', target: 100, metadata: {} },
  
  // Level achievements
  { id: 'level-5', type: 'level', name: 'Rising Star', description: 'Reach level 5', icon: 'trending-up', rarity: 'common', target: 5, metadata: {} },
  { id: 'level-10', type: 'level', name: 'Dedicated Learner', description: 'Reach level 10', icon: 'award', rarity: 'uncommon', target: 10, metadata: {} },
  { id: 'level-25', type: 'level', name: 'Expert', description: 'Reach level 25', icon: 'medal', rarity: 'rare', target: 25, metadata: {} },
  { id: 'level-50', type: 'level', name: 'Master', description: 'Reach level 50', icon: 'crown', rarity: 'epic', target: 50, metadata: {} },
];

// ============================================================================
// TYPES
// ============================================================================

interface UserState {
  profile: UserProfile;
  settings: UserSettings;
  isLoading: boolean;
}

interface UserActions {
  // Profile
  updateProfile: (updates: Partial<UserProfile>) => void;
  setDisplayName: (name: string) => void;
  
  // XP & Levels
  addXP: (amount: number) => void;
  getCurrentLevel: () => number;
  getLevelProgress: () => number;
  getXPForNextLevel: () => number;
  getLevelTitle: () => string;
  
  // Streaks
  updateStreak: () => void;
  resetStreak: () => void;
  
  // Achievements
  checkAchievements: (stats: AchievementStats) => void;
  unlockAchievement: (achievementId: string) => void;
  getUnlockedAchievements: () => Achievement[];
  getLockedAchievements: () => Achievement[];
  
  // Settings
  updateSettings: (updates: Partial<UserSettings>) => void;
  setTheme: (theme: ThemeId) => void;
  setDensity: (density: LayoutDensity) => void;
  setFontFamily: (font: string) => void;
  setFontScale: (scale: number) => void;
  updateNotifications: (updates: Partial<NotificationSettings>) => void;
  setKeyboardShortcut: (action: string, shortcut: string) => void;
  resetSettings: () => void;
  
  // Data management
  exportData: () => Promise<string>;
  importData: (data: string) => Promise<void>;
  resetAllData: () => void;
}

interface AchievementStats {
  totalSessions?: number;
  currentStreak?: number;
  totalTasksCompleted?: number;
  totalNotesCreated?: number;
  currentLevel?: number;
}

// ============================================================================
// INITIAL STATE
// ============================================================================

const initialState: UserState = {
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  isLoading: false,
};

// ============================================================================
// STORE
// ============================================================================

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Update profile
      updateProfile: (updates) =>
        set((state) => ({
          profile: {
            ...state.profile,
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        })),

      // Set display name
      setDisplayName: (name) => get().updateProfile({ displayName: name }),

      // Add XP
      addXP: (amount) => {
        const { profile } = get();
        const newTotalXP = profile.totalXp + amount;
        const newLevel = getLevelFromXP(newTotalXP);

        set((state) => ({
          profile: {
            ...state.profile,
            totalXp: newTotalXP,
            level: newLevel,
            updatedAt: new Date().toISOString(),
          },
        }));

        // Check for level achievements
        get().checkAchievements({ currentLevel: newLevel });
      },

      // Level helpers
      getCurrentLevel: () => get().profile.level,
      getLevelProgress: () => getLevelProgress(get().profile.totalXp),
      getXPForNextLevel: () => getXPForNextLevel(get().profile.level),
      getLevelTitle: () => getLevelTitle(get().profile.level),

      // Update streak
      updateStreak: () => {
        const { profile } = get();
        const today = new Date().toDateString();
        const lastDate = profile.streakLastDate;

        if (lastDate === today) {
          // Already updated today
          return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let newStreak: number;
        if (lastDate === yesterday.toDateString()) {
          // Continuing streak
          newStreak = profile.currentStreak + 1;
        } else if (lastDate === null) {
          // First day
          newStreak = 1;
        } else {
          // Streak broken
          newStreak = 1;
        }

        const longestStreak = Math.max(profile.longestStreak, newStreak);

        set((state) => ({
          profile: {
            ...state.profile,
            currentStreak: newStreak,
            longestStreak,
            streakLastDate: today,
            updatedAt: new Date().toISOString(),
          },
        }));

        // Check for streak achievements
        get().checkAchievements({ currentStreak: newStreak });
      },

      // Reset streak
      resetStreak: () =>
        set((state) => ({
          profile: {
            ...state.profile,
            currentStreak: 0,
            streakLastDate: null,
            updatedAt: new Date().toISOString(),
          },
        })),

      // Check achievements
      checkAchievements: (stats) => {
        const { profile } = get();

        for (const def of ACHIEVEMENT_DEFINITIONS) {
          // Skip already unlocked
          if (profile.achievements.some((a) => a.id === def.id && a.unlockedAt)) {
            continue;
          }

          let currentProgress = 0;

          switch (def.type) {
            case 'focus':
              currentProgress = stats.totalSessions ?? 0;
              break;
            case 'streak':
              currentProgress = stats.currentStreak ?? profile.currentStreak;
              break;
            case 'tasks':
              currentProgress = stats.totalTasksCompleted ?? 0;
              break;
            case 'notes':
              currentProgress = stats.totalNotesCreated ?? 0;
              break;
            case 'level':
              currentProgress = stats.currentLevel ?? profile.level;
              break;
          }

          if (currentProgress >= def.target) {
            get().unlockAchievement(def.id);
          }
        }
      },

      // Unlock achievement
      unlockAchievement: (achievementId) => {
        const { profile } = get();
        const def = ACHIEVEMENT_DEFINITIONS.find((d) => d.id === achievementId);
        if (!def) return;

        const existing = profile.achievements.find((a) => a.id === achievementId);
        if (existing?.unlockedAt) return;

        const achievement: Achievement = {
          ...def,
          unlockedAt: new Date().toISOString(),
          progress: def.target,
        };

        set((state) => ({
          profile: {
            ...state.profile,
            achievements: [
              ...state.profile.achievements.filter((a) => a.id !== achievementId),
              achievement,
            ],
            updatedAt: new Date().toISOString(),
          },
        }));

        // Grant bonus XP for achievements
        const bonusXP = {
          common: 50,
          uncommon: 100,
          rare: 250,
          epic: 500,
          legendary: 1000,
        }[def.rarity];

        get().addXP(bonusXP);
      },

      // Get achievements
      getUnlockedAchievements: () =>
        get().profile.achievements.filter((a) => a.unlockedAt !== null),

      getLockedAchievements: () => {
        const unlocked = new Set(get().profile.achievements.map((a) => a.id));
        return ACHIEVEMENT_DEFINITIONS.filter((d) => !unlocked.has(d.id)).map(
          (d) => ({ ...d, unlockedAt: null, progress: 0 })
        );
      },

      // Settings
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      setTheme: (theme) => get().updateSettings({ theme }),
      setDensity: (density) => get().updateSettings({ density }),
      setFontFamily: (fontFamily) => get().updateSettings({ fontFamily }),
      setFontScale: (fontScale) => get().updateSettings({ fontScale }),

      updateNotifications: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            notifications: { ...state.settings.notifications, ...updates },
          },
        })),

      setKeyboardShortcut: (action, shortcut) =>
        set((state) => ({
          settings: {
            ...state.settings,
            keyboardShortcuts: {
              ...state.settings.keyboardShortcuts,
              [action]: shortcut,
            },
          },
        })),

      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),

      // Data management
      exportData: async () => {
        const { profile, settings } = get();
        return JSON.stringify({ profile, settings }, null, 2);
      },

      importData: async (data) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.profile) {
            set({ profile: { ...DEFAULT_PROFILE, ...parsed.profile } });
          }
          if (parsed.settings) {
            set({ settings: { ...DEFAULT_SETTINGS, ...parsed.settings } });
          }
        } catch (error) {
          console.error('Failed to import data:', error);
          throw new Error('Invalid data format');
        }
      },

      resetAllData: () => set(initialState),
    }),
    {
      name: 'cognitive-os:user',
    }
  )
);
