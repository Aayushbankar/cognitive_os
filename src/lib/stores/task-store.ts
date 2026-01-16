// ============================================================================
// COGNITIVE OS — TASK STORE
// Complete task management with CRUD, filtering, sorting, scheduling
// ============================================================================

import { create } from 'zustand';
import type { Task, TaskStatus, TaskPriority, EnergyLevel } from '@/types';
import { dbGetAll, dbPut, dbDelete, generateId, getTimestamp } from '@/lib/db';

// ============================================================================
// TYPES
// ============================================================================

interface TaskFilters {
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  energyLevel: EnergyLevel | 'all';
  projectId: string | 'all';
  subjectId: string | 'all';
  tags: string[];
  search: string;
  showCompleted: boolean;
  dateRange: {
    start: string | null;
    end: string | null;
  };
}

interface TaskState {
  tasks: Task[];
  selectedTaskId: string | null;
  editingTaskId: string | null;
  filters: TaskFilters;
  sortBy: 'deadline' | 'priority' | 'created' | 'updated' | 'title';
  sortOrder: 'asc' | 'desc';
  isLoading: boolean;
  error: string | null;
}

interface TaskActions {
  // CRUD
  loadTasks: () => Promise<void>;
  createTask: (task: Partial<Task>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  duplicateTask: (id: string) => Promise<Task>;
  
  // Bulk operations
  bulkUpdateStatus: (ids: string[], status: TaskStatus) => Promise<void>;
  bulkDelete: (ids: string[]) => Promise<void>;
  
  // Selection
  selectTask: (id: string | null) => void;
  setEditingTask: (id: string | null) => void;
  
  // Filtering
  setFilter: <K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) => void;
  resetFilters: () => void;
  
  // Sorting
  setSortBy: (sortBy: TaskState['sortBy']) => void;
  toggleSortOrder: () => void;
  
  // Scheduling
  scheduleTask: (id: string, start: string, end: string) => Promise<void>;
  unscheduleTask: (id: string) => Promise<void>;
  
  // Status
  completeTask: (id: string) => Promise<void>;
  uncompleteTask: (id: string) => Promise<void>;
  
  // Dependencies
  addDependency: (taskId: string, dependencyId: string) => Promise<void>;
  removeDependency: (taskId: string, dependencyId: string) => Promise<void>;
  
  // Helpers
  getTaskById: (id: string) => Task | undefined;
  getFilteredTasks: () => Task[];
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksByProject: (projectId: string) => Task[];
  getOverdueTasks: () => Task[];
  getTodaysTasks: () => Task[];
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const defaultFilters: TaskFilters = {
  status: 'all',
  priority: 'all',
  energyLevel: 'all',
  projectId: 'all',
  subjectId: 'all',
  tags: [],
  search: '',
  showCompleted: false,
  dateRange: { start: null, end: null },
};

const initialState: TaskState = {
  tasks: [],
  selectedTaskId: null,
  editingTaskId: null,
  filters: defaultFilters,
  sortBy: 'deadline',
  sortOrder: 'asc',
  isLoading: false,
  error: null,
};

// ============================================================================
// PRIORITY ORDER
// ============================================================================

const priorityOrder: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

// ============================================================================
// STORE
// ============================================================================

export const useTaskStore = create<TaskState & TaskActions>()((set, get) => ({
  ...initialState,

  // Load all tasks from IndexedDB
  loadTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await dbGetAll('tasks');
      set({ tasks, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load tasks', isLoading: false });
      console.error('Failed to load tasks:', error);
    }
  },

  // Create new task
  createTask: async (taskData) => {
    const now = getTimestamp();
    const task: Task = {
      id: generateId(),
      title: taskData.title ?? 'Untitled Task',
      description: taskData.description ?? '',
      status: taskData.status ?? 'todo',
      priority: taskData.priority ?? 'medium',
      energyLevel: taskData.energyLevel ?? 'medium',
      difficulty: taskData.difficulty ?? 3,
      estimatedMinutes: taskData.estimatedMinutes ?? 30,
      actualMinutes: 0,
      deadline: taskData.deadline ?? null,
      scheduledStart: taskData.scheduledStart ?? null,
      scheduledEnd: taskData.scheduledEnd ?? null,
      completedAt: null,
      tags: taskData.tags ?? [],
      projectId: taskData.projectId ?? null,
      subjectId: taskData.subjectId ?? null,
      noteLinks: taskData.noteLinks ?? [],
      resourceLinks: taskData.resourceLinks ?? [],
      dependencies: taskData.dependencies ?? [],
      dependents: taskData.dependents ?? [],
      recurring: taskData.recurring ?? null,
      xpEarned: 0,
      createdAt: now,
      updatedAt: now,
    };

    await dbPut('tasks', task);
    set((state) => ({ tasks: [...state.tasks, task] }));
    return task;
  },

  // Update existing task
  updateTask: async (id, updates) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const updatedTask: Task = {
      ...task,
      ...updates,
      updatedAt: getTimestamp(),
    };

    await dbPut('tasks', updatedTask);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
    }));
  },

  // Delete task
  deleteTask: async (id) => {
    await dbDelete('tasks', id);
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
      editingTaskId: state.editingTaskId === id ? null : state.editingTaskId,
    }));
  },

  // Duplicate task
  duplicateTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) throw new Error('Task not found');

    return get().createTask({
      ...task,
      title: `${task.title} (Copy)`,
      status: 'todo',
      completedAt: null,
      xpEarned: 0,
    });
  },

  // Bulk update status
  bulkUpdateStatus: async (ids, status) => {
    const now = getTimestamp();
    const updates = ids.map(async (id) => {
      const task = get().tasks.find((t) => t.id === id);
      if (task) {
        const updatedTask: Task = {
          ...task,
          status,
          completedAt: status === 'done' ? now : null,
          updatedAt: now,
        };
        await dbPut('tasks', updatedTask);
        return updatedTask;
      }
      return null;
    });

    await Promise.all(updates);
    set((state) => ({
      tasks: state.tasks.map((t) => {
        if (ids.includes(t.id)) {
          return {
            ...t,
            status,
            completedAt: status === 'done' ? now : null,
            updatedAt: now,
          };
        }
        return t;
      }),
    }));
  },

  // Bulk delete
  bulkDelete: async (ids) => {
    await Promise.all(ids.map((id) => dbDelete('tasks', id)));
    set((state) => ({
      tasks: state.tasks.filter((t) => !ids.includes(t.id)),
      selectedTaskId: ids.includes(state.selectedTaskId ?? '')
        ? null
        : state.selectedTaskId,
    }));
  },

  // Selection
  selectTask: (id) => set({ selectedTaskId: id }),
  setEditingTask: (id) => set({ editingTaskId: id }),

  // Filtering
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  // Sorting
  setSortBy: (sortBy) => set({ sortBy }),
  toggleSortOrder: () =>
    set((state) => ({ sortOrder: state.sortOrder === 'asc' ? 'desc' : 'asc' })),

  // Scheduling
  scheduleTask: async (id, start, end) => {
    await get().updateTask(id, {
      scheduledStart: start,
      scheduledEnd: end,
    });
  },

  unscheduleTask: async (id) => {
    await get().updateTask(id, {
      scheduledStart: null,
      scheduledEnd: null,
    });
  },

  // Complete/uncomplete
  completeTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    // Calculate XP
    const baseXP = task.estimatedMinutes * 2;
    const difficultyMultiplier = 0.5 + task.difficulty * 0.2;
    const xpEarned = Math.round(baseXP * difficultyMultiplier);

    await get().updateTask(id, {
      status: 'done',
      completedAt: getTimestamp(),
      xpEarned,
    });
  },

  uncompleteTask: async (id) => {
    await get().updateTask(id, {
      status: 'todo',
      completedAt: null,
      xpEarned: 0,
    });
  },

  // Dependencies
  addDependency: async (taskId, dependencyId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    const dependency = get().tasks.find((t) => t.id === dependencyId);
    if (!task || !dependency) return;

    await get().updateTask(taskId, {
      dependencies: [...new Set([...task.dependencies, dependencyId])],
    });
    await get().updateTask(dependencyId, {
      dependents: [...new Set([...dependency.dependents, taskId])],
    });
  },

  removeDependency: async (taskId, dependencyId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    const dependency = get().tasks.find((t) => t.id === dependencyId);
    if (!task || !dependency) return;

    await get().updateTask(taskId, {
      dependencies: task.dependencies.filter((id) => id !== dependencyId),
    });
    await get().updateTask(dependencyId, {
      dependents: dependency.dependents.filter((id) => id !== taskId),
    });
  },

  // Helpers
  getTaskById: (id) => get().tasks.find((t) => t.id === id),

  getFilteredTasks: () => {
    const { tasks, filters, sortBy, sortOrder } = get();

    let filtered = tasks.filter((task) => {
      // Status filter
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false;
      }

      // Show completed filter
      if (!filters.showCompleted && task.status === 'done') {
        return false;
      }

      // Priority filter
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      // Energy level filter
      if (
        filters.energyLevel !== 'all' &&
        task.energyLevel !== filters.energyLevel
      ) {
        return false;
      }

      // Project filter
      if (filters.projectId !== 'all' && task.projectId !== filters.projectId) {
        return false;
      }

      // Subject filter
      if (filters.subjectId !== 'all' && task.subjectId !== filters.subjectId) {
        return false;
      }

      // Tags filter
      if (
        filters.tags.length > 0 &&
        !filters.tags.some((tag) => task.tags.includes(tag))
      ) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        if (
          !task.title.toLowerCase().includes(search) &&
          !task.description.toLowerCase().includes(search)
        ) {
          return false;
        }
      }

      // Date range filter
      if (filters.dateRange.start && task.deadline) {
        if (new Date(task.deadline) < new Date(filters.dateRange.start)) {
          return false;
        }
      }
      if (filters.dateRange.end && task.deadline) {
        if (new Date(task.deadline) > new Date(filters.dateRange.end)) {
          return false;
        }
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'deadline':
          if (!a.deadline && !b.deadline) comparison = 0;
          else if (!a.deadline) comparison = 1;
          else if (!b.deadline) comparison = -1;
          else
            comparison =
              new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          break;
        case 'priority':
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'created':
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'updated':
          comparison =
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  },

  getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),

  getTasksByProject: (projectId) =>
    get().tasks.filter((t) => t.projectId === projectId),

  getOverdueTasks: () => {
    const now = new Date();
    return get().tasks.filter((t) => {
      if (t.status === 'done' || !t.deadline) return false;
      return new Date(t.deadline) < now;
    });
  },

  getTodaysTasks: () => {
    const today = new Date().toDateString();
    return get().tasks.filter((t) => {
      if (t.scheduledStart) {
        return new Date(t.scheduledStart).toDateString() === today;
      }
      if (t.deadline) {
        return new Date(t.deadline).toDateString() === today;
      }
      return false;
    });
  },
}));
