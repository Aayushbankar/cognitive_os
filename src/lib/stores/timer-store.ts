// ============================================================================
// COGNITIVE OS — TIMER STORE
// Timer and mode management with session tracking
// ============================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Mode, ModeConfig, TimerSession, TimerState as TimerStateType } from '@/types';
import { dbGetAll, dbPut, generateId, getTimestamp } from '@/lib/db';

// ============================================================================
// BUILT-IN MODES
// ============================================================================

export const BUILT_IN_MODES: Mode[] = [
  {
    id: 'focus',
    name: 'Focus',
    description: 'Standard focused work session',
    icon: 'target',
    color: '#facc15',
    isBuiltIn: true,
    config: {
      defaultDuration: 25 * 60,
      breakDuration: 5 * 60,
      sessionsBeforeLongBreak: 4,
      longBreakDuration: 15 * 60,
      uiDensity: 'normal',
      hideMetrics: false,
      suppressNotifications: true,
      lockDistractions: false,
      recallPrompts: false,
      rapidCycles: false,
      interruptionShielding: false,
      soundEnabled: true,
      startSound: 'bell',
      endSound: 'chime',
      tickSound: null,
    },
  },
  {
    id: 'zen',
    name: 'Zen',
    description: 'Distraction-free, metrics hidden',
    icon: 'moon',
    color: '#a78bfa',
    isBuiltIn: true,
    config: {
      defaultDuration: 45 * 60,
      breakDuration: 10 * 60,
      sessionsBeforeLongBreak: 2,
      longBreakDuration: 20 * 60,
      uiDensity: 'minimal',
      hideMetrics: true,
      suppressNotifications: true,
      lockDistractions: false,
      recallPrompts: false,
      rapidCycles: false,
      interruptionShielding: true,
      soundEnabled: false,
      startSound: null,
      endSound: 'soft-chime',
      tickSound: null,
    },
  },
  {
    id: 'grind',
    name: 'Grind',
    description: 'Intense focus, lock distractions',
    icon: 'flame',
    color: '#ef4444',
    isBuiltIn: true,
    config: {
      defaultDuration: 50 * 60,
      breakDuration: 10 * 60,
      sessionsBeforeLongBreak: 3,
      longBreakDuration: 30 * 60,
      uiDensity: 'reduced',
      hideMetrics: false,
      suppressNotifications: true,
      lockDistractions: true,
      recallPrompts: false,
      rapidCycles: false,
      interruptionShielding: true,
      soundEnabled: true,
      startSound: 'power-up',
      endSound: 'victory',
      tickSound: null,
    },
  },
  {
    id: 'learn',
    name: 'Learn',
    description: 'Learning with recall prompts',
    icon: 'book-open',
    color: '#22c55e',
    isBuiltIn: true,
    config: {
      defaultDuration: 25 * 60,
      breakDuration: 5 * 60,
      sessionsBeforeLongBreak: 4,
      longBreakDuration: 15 * 60,
      uiDensity: 'normal',
      hideMetrics: false,
      suppressNotifications: false,
      lockDistractions: false,
      recallPrompts: true,
      rapidCycles: false,
      interruptionShielding: false,
      soundEnabled: true,
      startSound: 'bell',
      endSound: 'chime',
      tickSound: null,
    },
  },
  {
    id: 'review',
    name: 'Review',
    description: 'Rapid cycles for active recall',
    icon: 'refresh-cw',
    color: '#3b82f6',
    isBuiltIn: true,
    config: {
      defaultDuration: 10 * 60,
      breakDuration: 2 * 60,
      sessionsBeforeLongBreak: 6,
      longBreakDuration: 10 * 60,
      uiDensity: 'normal',
      hideMetrics: false,
      suppressNotifications: true,
      lockDistractions: false,
      recallPrompts: true,
      rapidCycles: true,
      interruptionShielding: false,
      soundEnabled: true,
      startSound: 'tick',
      endSound: 'ding',
      tickSound: 'soft-tick',
    },
  },
  {
    id: 'code',
    name: 'Code',
    description: 'Long sessions, interruption shielding',
    icon: 'code',
    color: '#06b6d4',
    isBuiltIn: true,
    config: {
      defaultDuration: 90 * 60,
      breakDuration: 15 * 60,
      sessionsBeforeLongBreak: 2,
      longBreakDuration: 30 * 60,
      uiDensity: 'full',
      hideMetrics: true,
      suppressNotifications: true,
      lockDistractions: true,
      recallPrompts: false,
      rapidCycles: false,
      interruptionShielding: true,
      soundEnabled: true,
      startSound: 'keyboard',
      endSound: 'success',
      tickSound: null,
    },
  },
];

// ============================================================================
// TYPES
// ============================================================================

interface TimerState {
  // Timer state
  timerState: TimerStateType;
  remainingSeconds: number;
  currentSessionNumber: number;
  
  // Mode
  activeModeId: string;
  modes: Mode[];
  
  // Current session
  currentSession: Partial<TimerSession> | null;
  sessions: TimerSession[];
  
  // Task association
  activeTaskId: string | null;
  
  // UI
  timerVisible: boolean;
  timerExpanded: boolean;
  
  // Stats for current day
  todayFocusMinutes: number;
  todayCompletedSessions: number;
  
  isLoading: boolean;
}

interface TimerActions {
  // Timer controls
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  skipToBreak: () => void;
  skipBreak: () => void;
  tick: () => void;
  
  // Mode management
  loadModes: () => Promise<void>;
  setActiveMode: (modeId: string) => void;
  createMode: (mode: Partial<Mode>) => Promise<Mode>;
  updateMode: (id: string, updates: Partial<ModeConfig>) => Promise<void>;
  deleteMode: (id: string) => Promise<void>;
  
  // Task association
  setActiveTask: (taskId: string | null) => void;
  
  // Session management
  loadSessions: () => Promise<void>;
  completeSession: () => Promise<void>;
  addInterruption: () => void;
  
  // UI
  toggleTimerVisible: () => void;
  toggleTimerExpanded: () => void;
  
  // Helpers
  getActiveMode: () => Mode;
  getModeDuration: () => number;
  getBreakDuration: () => number;
}

// ============================================================================
// INITIAL STATE
// ============================================================================

const initialState: TimerState = {
  timerState: 'idle',
  remainingSeconds: 25 * 60,
  currentSessionNumber: 1,
  activeModeId: 'focus',
  modes: BUILT_IN_MODES,
  currentSession: null,
  sessions: [],
  activeTaskId: null,
  timerVisible: true,
  timerExpanded: false,
  todayFocusMinutes: 0,
  todayCompletedSessions: 0,
  isLoading: false,
};

// ============================================================================
// STORE
// ============================================================================

export const useTimerStore = create<TimerState & TimerActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Start timer
      startTimer: () => {
        const mode = get().getActiveMode();
        const now = getTimestamp();

        set({
          timerState: 'running',
          remainingSeconds: mode.config.defaultDuration,
          currentSession: {
            id: generateId(),
            modeId: mode.id,
            startTime: now,
            taskId: get().activeTaskId,
            interruptions: 0,
            completed: false,
            xpEarned: 0,
          },
        });
      },

      // Pause timer
      pauseTimer: () => {
        if (get().timerState === 'running') {
          set({ timerState: 'paused' });
        }
      },

      // Resume timer
      resumeTimer: () => {
        if (get().timerState === 'paused') {
          set({ timerState: 'running' });
        }
      },

      // Stop timer
      stopTimer: () => {
        set({
          timerState: 'idle',
          remainingSeconds: get().getActiveMode().config.defaultDuration,
          currentSession: null,
        });
      },

      // Skip to break
      skipToBreak: () => {
        const mode = get().getActiveMode();
        const isLongBreak =
          get().currentSessionNumber % mode.config.sessionsBeforeLongBreak === 0;

        set({
          timerState: isLongBreak ? 'longBreak' : 'break',
          remainingSeconds: isLongBreak
            ? mode.config.longBreakDuration
            : mode.config.breakDuration,
        });
      },

      // Skip break
      skipBreak: () => {
        const mode = get().getActiveMode();
        set({
          timerState: 'idle',
          remainingSeconds: mode.config.defaultDuration,
          currentSessionNumber: get().currentSessionNumber + 1,
        });
      },

      // Tick (called every second)
      tick: () => {
        const { timerState, remainingSeconds } = get();

        if (timerState !== 'running' && timerState !== 'break' && timerState !== 'longBreak') {
          return;
        }

        if (remainingSeconds <= 1) {
          if (timerState === 'running') {
            get().completeSession();
          } else {
            get().skipBreak();
          }
          return;
        }

        set({ remainingSeconds: remainingSeconds - 1 });
      },

      // Load modes from DB
      loadModes: async () => {
        set({ isLoading: true });
        try {
          const customModes = await dbGetAll('modes');
          set({
            modes: [...BUILT_IN_MODES, ...customModes],
            isLoading: false,
          });
        } catch (error) {
          console.error('Failed to load modes:', error);
          set({ isLoading: false });
        }
      },

      // Set active mode
      setActiveMode: (modeId) => {
        const mode = get().modes.find((m) => m.id === modeId);
        if (mode) {
          set({
            activeModeId: modeId,
            remainingSeconds: mode.config.defaultDuration,
            timerState: 'idle',
          });
        }
      },

      // Create custom mode
      createMode: async (modeData) => {
        const defaultConfig = BUILT_IN_MODES[0]!.config;
        const mode: Mode = {
          id: generateId(),
          name: modeData.name ?? 'Custom Mode',
          description: modeData.description ?? '',
          icon: modeData.icon ?? 'settings',
          color: modeData.color ?? '#6b7280',
          isBuiltIn: false,
          config: { ...defaultConfig, ...modeData.config },
        };

        await dbPut('modes', mode);
        set((state) => ({ modes: [...state.modes, mode] }));
        return mode;
      },

      // Update mode
      updateMode: async (id, updates) => {
        const mode = get().modes.find((m) => m.id === id);
        if (!mode || mode.isBuiltIn) return;

        const updatedMode: Mode = {
          ...mode,
          config: { ...mode.config, ...updates },
        };

        await dbPut('modes', updatedMode);
        set((state) => ({
          modes: state.modes.map((m) => (m.id === id ? updatedMode : m)),
        }));
      },

      // Delete mode
      deleteMode: async (id) => {
        const mode = get().modes.find((m) => m.id === id);
        if (!mode || mode.isBuiltIn) return;

        await dbPut('modes', mode); // Should be dbDelete
        set((state) => ({
          modes: state.modes.filter((m) => m.id !== id),
          activeModeId: state.activeModeId === id ? 'focus' : state.activeModeId,
        }));
      },

      // Set active task
      setActiveTask: (taskId) => set({ activeTaskId: taskId }),

      // Load sessions
      loadSessions: async () => {
        try {
          const sessions = await dbGetAll('sessions');
          
          // Calculate today's stats
          const today = new Date().toDateString();
          const todaySessions = sessions.filter(
            (s) => new Date(s.startTime).toDateString() === today
          );
          
          const todayFocusMinutes = Math.round(
            todaySessions.reduce((acc, s) => acc + s.duration, 0) / 60
          );
          const todayCompletedSessions = todaySessions.filter((s) => s.completed).length;

          set({ sessions, todayFocusMinutes, todayCompletedSessions });
        } catch (error) {
          console.error('Failed to load sessions:', error);
        }
      },

      // Complete session
      completeSession: async () => {
        const { currentSession, getActiveMode, currentSessionNumber } = get();
        const mode = getActiveMode();

        if (!currentSession) return;

        const now = getTimestamp();
        const duration =
          mode.config.defaultDuration -
          get().remainingSeconds +
          mode.config.defaultDuration;

        // Calculate XP
        const baseXP = Math.round(duration / 60) * 10;
        const xpEarned = Math.max(5, baseXP);

        const completedSession: TimerSession = {
          id: currentSession.id ?? generateId(),
          modeId: mode.id,
          startTime: currentSession.startTime ?? now,
          endTime: now,
          duration,
          taskId: currentSession.taskId ?? null,
          interruptions: currentSession.interruptions ?? 0,
          completed: true,
          xpEarned,
        };

        await dbPut('sessions', completedSession);

        // Check if long break
        const isLongBreak =
          currentSessionNumber % mode.config.sessionsBeforeLongBreak === 0;

        set((state) => ({
          sessions: [...state.sessions, completedSession],
          todayFocusMinutes: state.todayFocusMinutes + Math.round(duration / 60),
          todayCompletedSessions: state.todayCompletedSessions + 1,
          timerState: isLongBreak ? 'longBreak' : 'break',
          remainingSeconds: isLongBreak
            ? mode.config.longBreakDuration
            : mode.config.breakDuration,
          currentSession: null,
        }));
      },

      // Add interruption
      addInterruption: () => {
        set((state) => ({
          currentSession: state.currentSession
            ? {
                ...state.currentSession,
                interruptions: (state.currentSession.interruptions ?? 0) + 1,
              }
            : null,
        }));
      },

      // UI toggles
      toggleTimerVisible: () =>
        set((state) => ({ timerVisible: !state.timerVisible })),
      toggleTimerExpanded: () =>
        set((state) => ({ timerExpanded: !state.timerExpanded })),

      // Helpers
      getActiveMode: () => {
        const { modes, activeModeId } = get();
        return modes.find((m) => m.id === activeModeId) ?? BUILT_IN_MODES[0]!;
      },

      getModeDuration: () => get().getActiveMode().config.defaultDuration,
      getBreakDuration: () => get().getActiveMode().config.breakDuration,
    }),
    {
      name: 'cognitive-os:timer',
      partialize: (state) => ({
        activeModeId: state.activeModeId,
        currentSessionNumber: state.currentSessionNumber,
        todayFocusMinutes: state.todayFocusMinutes,
        todayCompletedSessions: state.todayCompletedSessions,
        timerVisible: state.timerVisible,
      }),
    }
  )
);
