// ============================================================================
// COGNITIVE OS — TYPE DEFINITIONS
// Complete TypeScript interfaces for the entire system
// ============================================================================

// ============================================================================
// TASK SYSTEM
// ============================================================================

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked' | 'cancelled';
export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';
export type EnergyLevel = 'high' | 'medium' | 'low';
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface RecurringConfig {
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  interval: number;
  daysOfWeek?: number[];
  endDate?: string;
  nextOccurrence: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  energyLevel: EnergyLevel;
  difficulty: Difficulty;
  estimatedMinutes: number;
  actualMinutes: number;
  deadline: string | null;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  completedAt: string | null;
  tags: string[];
  projectId: string | null;
  subjectId: string | null;
  noteLinks: string[];
  resourceLinks: string[];
  dependencies: string[];
  dependents: string[];
  recurring: RecurringConfig | null;
  xpEarned: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  taskCount: number;
  completedTaskCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// NOTES SYSTEM
// ============================================================================

export interface NoteVersion {
  id: string;
  content: string;
  timestamp: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  backlinks: string[];
  forwardLinks: string[];
  embeddedTasks: string[];
  resourceLinks: string[];
  versions: NoteVersion[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  children: string[];
  noteCount: number;
  icon: string;
  color: string;
  isExpanded: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// RESOURCE SYSTEM
// ============================================================================

export type ResourceType = 'pdf' | 'link' | 'video' | 'file' | 'bookmark' | 'reference';

export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  description: string;
  url?: string;
  filePath?: string;
  fileSize?: number;
  mimeType?: string;
  thumbnail?: string;
  folderId: string | null;
  tags: string[];
  subjectId: string | null;
  noteLinks: string[];
  taskLinks: string[];
  metadata: Record<string, unknown>;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceFolder {
  id: string;
  name: string;
  parentId: string | null;
  children: string[];
  resourceCount: number;
  icon: string;
  color: string;
  isExpanded: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// TIMER & MODE SYSTEM
// ============================================================================

export type UIDensity = 'minimal' | 'reduced' | 'normal' | 'full';

export interface ModeConfig {
  defaultDuration: number;
  breakDuration: number;
  sessionsBeforeLongBreak: number;
  longBreakDuration: number;
  uiDensity: UIDensity;
  hideMetrics: boolean;
  suppressNotifications: boolean;
  lockDistractions: boolean;
  recallPrompts: boolean;
  rapidCycles: boolean;
  interruptionShielding: boolean;
  soundEnabled: boolean;
  startSound: string | null;
  endSound: string | null;
  tickSound: string | null;
}

export interface Mode {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isBuiltIn: boolean;
  config: ModeConfig;
}

export type TimerState = 'idle' | 'running' | 'paused' | 'break' | 'longBreak';

export interface TimerSession {
  id: string;
  modeId: string;
  startTime: string;
  endTime: string | null;
  duration: number;
  taskId: string | null;
  interruptions: number;
  completed: boolean;
  xpEarned: number;
}

// ============================================================================
// ANALYTICS & METRICS
// ============================================================================

export interface DailyMetrics {
  date: string;
  focusMinutes: number;
  tasksCompleted: number;
  tasksCreated: number;
  notesCreated: number;
  notesEdited: number;
  xpEarned: number;
  streakMaintained: boolean;
  sessions: string[];
  tasksByPriority: Record<TaskPriority, number>;
  tasksBySubject: Record<string, number>;
}

export interface WeeklyMetrics {
  weekStart: string;
  weekEnd: string;
  totalFocusMinutes: number;
  totalTasksCompleted: number;
  averageDailyFocus: number;
  mostProductiveDay: string;
  dailyMetrics: string[];
}

export interface MonthlyMetrics {
  month: string;
  year: number;
  totalFocusMinutes: number;
  totalTasksCompleted: number;
  averageDailyFocus: number;
  weeklyMetrics: string[];
  topSubjects: Array<{ subjectId: string; focusMinutes: number }>;
}

// ============================================================================
// GAMIFICATION
// ============================================================================

export interface Achievement {
  id: string;
  type: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  unlockedAt: string | null;
  progress: number;
  target: number;
  metadata: Record<string, unknown>;
}

export interface LevelThreshold {
  level: number;
  xpRequired: number;
  title: string;
  color: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  streakLastDate: string | null;
  achievements: Achievement[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// SETTINGS & CUSTOMIZATION
// ============================================================================

export type ThemeId = 
  | 'light' 
  | 'dark' 
  | 'low-contrast' 
  | 'high-contrast' 
  | 'terminal' 
  | 'grayscale' 
  | 'print' 
  | 'distraction-free';

export type LayoutDensity = 'compact' | 'comfortable' | 'spacious';

export interface PanelConfig {
  id: string;
  position: 'left' | 'right' | 'bottom' | 'floating';
  width: number;
  height: number;
  isVisible: boolean;
  isCollapsed: boolean;
  order: number;
}

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  panels: Record<string, PanelConfig>;
  isBuiltIn: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  timerAlerts: boolean;
  taskReminders: boolean;
  achievementAlerts: boolean;
  soundEnabled: boolean;
  volume: number;
}

export interface UserSettings {
  theme: ThemeId;
  customTheme: CustomTheme | null;
  layoutPreset: string;
  density: LayoutDensity;
  fontFamily: string;
  fontScale: number;
  keyboardShortcuts: Record<string, string>;
  panelConfig: Record<string, PanelConfig>;
  modeConfigs: Record<string, ModeConfig>;
  notifications: NotificationSettings;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  showMetricsInTopbar: boolean;
  defaultView: 'planner' | 'notes' | 'resources' | 'analytics';
}

export interface CustomTheme {
  id: string;
  name: string;
  colors: ThemeColors;
}

export interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  success: string;
  warning: string;
  info: string;
}

// ============================================================================
// WORKSPACE & UI
// ============================================================================

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  category: string;
  action: () => void;
}

export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  icon?: string;
}

export interface SidebarSection {
  id: string;
  label: string;
  icon: string;
  items: SidebarItem[];
  isExpanded: boolean;
}

export interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  href: string;
  badge?: string | number;
  isActive?: boolean;
}

// ============================================================================
// TAGS
// ============================================================================

export interface Tag {
  id: string;
  name: string;
  color: string;
  usageCount: number;
  createdAt: string;
}

// ============================================================================
// SEARCH
// ============================================================================

export type SearchResultType = 'task' | 'note' | 'resource' | 'folder' | 'project' | 'subject';

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  description?: string;
  matchedText?: string;
  score: number;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type WithTimestamps = {
  createdAt: string;
  updatedAt: string;
};

export type EntityId = string;

export type StoreName = 
  | 'tasks' 
  | 'notes' 
  | 'resources' 
  | 'folders' 
  | 'resourceFolders'
  | 'projects' 
  | 'subjects' 
  | 'tags' 
  | 'modes' 
  | 'sessions' 
  | 'dailyMetrics'
  | 'achievements';
