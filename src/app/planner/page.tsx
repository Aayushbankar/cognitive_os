// ============================================================================
// COGNITIVE OS — PLANNER PAGE
// Full task management with multiple views
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  SortAsc,
  MoreHorizontal,
  Calendar,
  Clock,
  Trash2,
  Edit,
  Copy,
  CheckCircle,
  List,
  LayoutGrid,
  CalendarDays,
} from 'lucide-react';
import { cn, formatDuration, getRelativeTime } from '@/lib/utils';
import { useTaskStore, useWorkspaceStore } from '@/lib/stores';
import type { Task, TaskStatus, TaskPriority } from '@/types';

// ============================================================================
// PRIORITY COLORS
// ============================================================================

const priorityConfig: Record<TaskPriority, { color: string; label: string; icon: string }> = {
  critical: { color: '#ef4444', label: 'Critical', icon: '🔴' },
  high: { color: '#f97316', label: 'High', icon: '🟠' },
  medium: { color: '#facc15', label: 'Medium', icon: '🟡' },
  low: { color: '#22c55e', label: 'Low', icon: '🟢' },
};

const statusConfig: Record<TaskStatus, { color: string; label: string }> = {
  todo: { color: 'rgb(var(--muted-foreground))', label: 'To Do' },
  in_progress: { color: 'rgb(var(--info))', label: 'In Progress' },
  done: { color: 'rgb(var(--success))', label: 'Done' },
  blocked: { color: 'rgb(var(--warning))', label: 'Blocked' },
  cancelled: { color: 'rgb(var(--destructive))', label: 'Cancelled' },
};

// ============================================================================
// TASK CARD COMPONENT
// ============================================================================

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

function TaskCard({ task, onComplete, onEdit, onDelete, onDuplicate }: TaskCardProps) {
  const priority = priorityConfig[task.priority];
  const isCompleted = task.status === 'done';

  return (
    <div
      className={cn(
        'group relative flex items-start gap-3 p-4 rounded-lg border transition-all',
        isCompleted
          ? 'bg-[rgb(var(--muted)/0.3)] border-[rgb(var(--border))] opacity-60'
          : 'bg-[rgb(var(--card))] border-[rgb(var(--border))] hover:border-[rgb(var(--primary)/0.5)] hover:shadow-md'
      )}
    >
      {/* Checkbox */}
      <button
        onClick={onComplete}
        className={cn(
          'mt-0.5 h-5 w-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all',
          isCompleted
            ? 'bg-[rgb(var(--success))] border-[rgb(var(--success))]'
            : 'hover:bg-[rgb(var(--primary)/0.1)]'
        )}
        style={{ borderColor: isCompleted ? undefined : priority.color }}
      >
        {isCompleted && <CheckCircle className="h-3 w-3 text-white" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={cn(
              'font-medium text-sm',
              isCompleted && 'line-through text-[rgb(var(--muted-foreground))]'
            )}
          >
            {task.title}
          </h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-[rgb(var(--destructive))]">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {task.description && (
          <p className="text-xs text-[rgb(var(--muted-foreground))] mt-1 line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {/* Priority Badge */}
          <Badge
            variant="outline"
            className="text-xs"
            style={{ borderColor: priority.color, color: priority.color }}
          >
            {priority.icon} {priority.label}
          </Badge>

          {/* Estimated Time */}
          <div className="flex items-center gap-1 text-xs text-[rgb(var(--muted-foreground))]">
            <Clock className="h-3 w-3" />
            {formatDuration(task.estimatedMinutes)}
          </div>

          {/* Deadline */}
          {task.deadline && (
            <div className="flex items-center gap-1 text-xs text-[rgb(var(--muted-foreground))]">
              <Calendar className="h-3 w-3" />
              {getRelativeTime(task.deadline)}
            </div>
          )}

          {/* Difficulty */}
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  i < task.difficulty
                    ? 'bg-[rgb(var(--primary))]'
                    : 'bg-[rgb(var(--muted))]'
                )}
              />
            ))}
          </div>

          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="flex items-center gap-1">
              {task.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs px-1.5">
                  {tag}
                </Badge>
              ))}
              {task.tags.length > 2 && (
                <span className="text-xs text-[rgb(var(--muted-foreground))]">
                  +{task.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Priority Indicator */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
        style={{ backgroundColor: priority.color }}
      />
    </div>
  );
}

// ============================================================================
// KANBAN COLUMN
// ============================================================================

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

function KanbanColumn({
  title,
  status,
  tasks,
  onComplete,
  onEdit,
  onDelete,
  onDuplicate,
}: KanbanColumnProps) {
  const config = statusConfig[status];

  return (
    <div className="flex flex-col w-80 flex-shrink-0">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: config.color }}
          />
          <h3 className="font-medium text-sm">{title}</h3>
          <Badge variant="secondary" className="text-xs">
            {tasks.length}
          </Badge>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-2 pr-2">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={() => onComplete(task.id)}
              onEdit={() => onEdit(task.id)}
              onDelete={() => onDelete(task.id)}
              onDuplicate={() => onDuplicate(task.id)}
            />
          ))}
          {tasks.length === 0 && (
            <div className="p-4 border border-dashed border-[rgb(var(--border))] rounded-lg text-center text-sm text-[rgb(var(--muted-foreground))]">
              No tasks
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function PlannerPage() {
  const {
    tasks,
    loadTasks,
    completeTask,
    uncompleteTask,
    deleteTask,
    duplicateTask,
    filters,
    setFilter,
    sortBy,
    setSortBy,
    getFilteredTasks,
    setEditingTask,
  } = useTaskStore();
  const { openQuickTask, setBreadcrumbs } = useWorkspaceStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [view, setView] = React.useState<'list' | 'kanban' | 'calendar'>('list');

  const filteredTasks = getFilteredTasks();

  // Filter by search
  const displayedTasks = React.useMemo(() => {
    if (!searchQuery) return filteredTasks;
    const query = searchQuery.toLowerCase();
    return filteredTasks.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
    );
  }, [filteredTasks, searchQuery]);

  // Group by status for kanban
  const tasksByStatus = React.useMemo(() => {
    return {
      todo: displayedTasks.filter((t) => t.status === 'todo'),
      in_progress: displayedTasks.filter((t) => t.status === 'in_progress'),
      done: displayedTasks.filter((t) => t.status === 'done'),
      blocked: displayedTasks.filter((t) => t.status === 'blocked'),
    };
  }, [displayedTasks]);

  // Load data on mount
  React.useEffect(() => {
    loadTasks();
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'planner', label: 'Planner', icon: 'check-square' },
    ]);
  }, [loadTasks, setBreadcrumbs]);

  const handleComplete = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task?.status === 'done') {
      await uncompleteTask(id);
    } else {
      await completeTask(id);
    }
  };

  const handleEdit = (id: string) => {
    setEditingTask(id);
    // TODO: Open edit dialog
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  };

  const handleDuplicate = async (id: string) => {
    await duplicateTask(id);
  };

  return (
    <WorkspaceShell>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--border))]">
          <div>
            <h1 className="text-xl font-bold">Planner</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              {displayedTasks.length} tasks
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[rgb(var(--muted-foreground))]" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>

            {/* Priority Filter */}
            <Select
              value={filters.priority}
              onValueChange={(v) => setFilter('priority', v as TaskPriority | 'all')}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="critical">🔴 Critical</SelectItem>
                <SelectItem value="high">🟠 High</SelectItem>
                <SelectItem value="medium">🟡 Medium</SelectItem>
                <SelectItem value="low">🟢 Low</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-36">
                <SortAsc className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deadline">Deadline</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="updated">Updated</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>

            {/* View Toggle */}
            <div className="flex items-center border border-[rgb(var(--border))] rounded-md">
              <Button
                variant={view === 'list' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setView('list')}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={view === 'kanban' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setView('kanban')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={view === 'calendar' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setView('calendar')}
              >
                <CalendarDays className="h-4 w-4" />
              </Button>
            </div>

            {/* New Task */}
            <Button onClick={openQuickTask}>
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden p-4">
          {view === 'list' && (
            <ScrollArea className="h-full">
              <div className="space-y-2 max-w-4xl">
                {displayedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onComplete={() => handleComplete(task.id)}
                    onEdit={() => handleEdit(task.id)}
                    onDelete={() => handleDelete(task.id)}
                    onDuplicate={() => handleDuplicate(task.id)}
                  />
                ))}
                {displayedTasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <CheckCircle className="h-16 w-16 text-[rgb(var(--muted-foreground))] mb-4" />
                    <h3 className="text-lg font-medium mb-2">No tasks found</h3>
                    <p className="text-[rgb(var(--muted-foreground))] mb-4">
                      {filters.priority !== 'all' || searchQuery
                        ? 'Try adjusting your filters'
                        : 'Create your first task to get started'}
                    </p>
                    <Button onClick={openQuickTask}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Task
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}

          {view === 'kanban' && (
            <div className="flex gap-4 h-full overflow-x-auto pb-4">
              <KanbanColumn
                title="To Do"
                status="todo"
                tasks={tasksByStatus.todo}
                onComplete={handleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
              <KanbanColumn
                title="In Progress"
                status="in_progress"
                tasks={tasksByStatus.in_progress}
                onComplete={handleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
              <KanbanColumn
                title="Blocked"
                status="blocked"
                tasks={tasksByStatus.blocked}
                onComplete={handleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
              <KanbanColumn
                title="Done"
                status="done"
                tasks={tasksByStatus.done}
                onComplete={handleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
            </div>
          )}

          {view === 'calendar' && (
            <div className="flex items-center justify-center h-full text-[rgb(var(--muted-foreground))]">
              <div className="text-center">
                <CalendarDays className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Calendar view coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
