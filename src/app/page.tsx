// ============================================================================
// COGNITIVE OS — HOME PAGE
// Main dashboard with today's overview, quick actions, and stats
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  CheckSquare,
  Plus,
  Target,
  Flame,
  Trophy,
  TrendingUp,
  Clock,
  Zap,
  BookOpen,
  FileText,
} from 'lucide-react';
import { cn, formatDuration, getRelativeTime, formatDate } from '@/lib/utils';
import { useTaskStore, useNoteStore, useTimerStore, useUserStore, useWorkspaceStore } from '@/lib/stores';

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: {
    value: number;
    positive: boolean;
  };
  color?: string;
}

function StatCard({ title, value, description, icon: Icon, trend, color }: StatCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-[rgb(var(--muted-foreground))]">
          {title}
        </CardTitle>
        <div
          className="h-8 w-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: color ? `${color}20` : 'rgb(var(--muted))' }}
        >
          <Icon className="h-4 w-4" style={{ color: color ?? 'rgb(var(--muted-foreground))' }} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-[rgb(var(--muted-foreground))] mt-1">
            {description}
          </p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp
              className={cn(
                'h-3 w-3',
                trend.positive ? 'text-[rgb(var(--success))]' : 'text-[rgb(var(--destructive))] rotate-180'
              )}
            />
            <span
              className={cn(
                'text-xs font-medium',
                trend.positive ? 'text-[rgb(var(--success))]' : 'text-[rgb(var(--destructive))]'
              )}
            >
              {trend.positive ? '+' : ''}{trend.value}%
            </span>
            <span className="text-xs text-[rgb(var(--muted-foreground))]">vs last week</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// TASK ITEM COMPONENT
// ============================================================================

interface TaskItemProps {
  task: {
    id: string;
    title: string;
    priority: string;
    estimatedMinutes: number;
    deadline?: string | null;
  };
  onComplete: (id: string) => void;
}

function TaskItem({ task, onComplete }: TaskItemProps) {
  const priorityColors: Record<string, string> = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#facc15',
    low: '#22c55e',
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-[rgb(var(--card))] border border-[rgb(var(--border))] hover:border-[rgb(var(--primary)/0.5)] transition-colors">
      <button
        onClick={() => onComplete(task.id)}
        className="h-5 w-5 rounded-full border-2 flex-shrink-0 hover:bg-[rgb(var(--primary)/0.1)] transition-colors"
        style={{ borderColor: priorityColors[task.priority] }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{task.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-[rgb(var(--muted-foreground))]">
            {formatDuration(task.estimatedMinutes)}
          </span>
          {task.deadline && (
            <span className="text-xs text-[rgb(var(--muted-foreground))]">
              • {getRelativeTime(task.deadline)}
            </span>
          )}
        </div>
      </div>
      <Badge
        variant="outline"
        className="text-xs"
        style={{ borderColor: priorityColors[task.priority], color: priorityColors[task.priority] }}
      >
        {task.priority}
      </Badge>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function HomePage() {
  const { tasks, loadTasks, completeTask, getTodaysTasks, getOverdueTasks } = useTaskStore();
  const { notes, loadNotes } = useNoteStore();
  const { profile, getLevelProgress } = useUserStore();
  const { todayFocusMinutes, todayCompletedSessions, startTimer, setActiveMode } = useTimerStore();
  const { openQuickTask, openQuickNote, setBreadcrumbs } = useWorkspaceStore();

  const levelProgress = getLevelProgress();
  const todaysTasks = getTodaysTasks();
  const overdueTasks = getOverdueTasks();
  const pendingTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled');

  // Load data on mount
  React.useEffect(() => {
    loadTasks();
    loadNotes();
    setBreadcrumbs([{ id: 'home', label: 'Home', icon: 'home' }]);
  }, [loadTasks, loadNotes, setBreadcrumbs]);

  const greeting = React.useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <WorkspaceShell>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {greeting}, {profile.displayName}
            </h1>
            <p className="text-[rgb(var(--muted-foreground))] mt-1">
              {formatDate(new Date(), 'full')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={openQuickNote}>
              <FileText className="h-4 w-4 mr-2" />
              New Note
            </Button>
            <Button onClick={openQuickTask}>
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Focus Time Today"
            value={formatDuration(todayFocusMinutes)}
            description={`${todayCompletedSessions} sessions completed`}
            icon={Clock}
            color="#facc15"
          />
          <StatCard
            title="Tasks Pending"
            value={pendingTasks.length}
            description={`${overdueTasks.length} overdue`}
            icon={CheckSquare}
            color="#3b82f6"
          />
          <StatCard
            title="Current Streak"
            value={`${profile.currentStreak} days`}
            description={`Best: ${profile.longestStreak} days`}
            icon={Flame}
            color="#f97316"
          />
          <StatCard
            title="Level Progress"
            value={`Level ${profile.level}`}
            description={`${profile.totalXp} XP total`}
            icon={Trophy}
            color="#a855f7"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today's Tasks */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Today's Tasks</CardTitle>
                <CardDescription>
                  {todaysTasks.length} tasks scheduled for today
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={openQuickTask}>
                <Plus className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {todaysTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Target className="h-12 w-12 text-[rgb(var(--muted-foreground))] mb-4" />
                      <p className="text-[rgb(var(--muted-foreground))]">
                        No tasks scheduled for today
                      </p>
                      <Button variant="outline" className="mt-4" onClick={openQuickTask}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add a task
                      </Button>
                    </div>
                  ) : (
                    todaysTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onComplete={completeTask}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-4">
            {/* Focus Session Card */}
            <Card className="bg-gradient-to-br from-[rgb(var(--primary)/0.1)] to-[rgb(var(--accent)/0.05)] border-[rgb(var(--primary)/0.2)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-[rgb(var(--primary))]" />
                  Start Focus Session
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="h-auto py-3 flex-col gap-1"
                    onClick={() => {
                      setActiveMode('focus');
                      startTimer();
                    }}
                  >
                    <Target className="h-5 w-5" />
                    <span className="text-xs">Focus</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-3 flex-col gap-1"
                    onClick={() => {
                      setActiveMode('grind');
                      startTimer();
                    }}
                  >
                    <Flame className="h-5 w-5" />
                    <span className="text-xs">Grind</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-3 flex-col gap-1"
                    onClick={() => {
                      setActiveMode('learn');
                      startTimer();
                    }}
                  >
                    <BookOpen className="h-5 w-5" />
                    <span className="text-xs">Learn</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-3 flex-col gap-1"
                    onClick={() => {
                      setActiveMode('zen');
                      startTimer();
                    }}
                  >
                    <span className="text-lg">🧘</span>
                    <span className="text-xs">Zen</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Level Progress Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Level Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-xl bg-[rgb(var(--primary))] flex items-center justify-center text-[rgb(var(--primary-foreground))] font-bold">
                      {profile.level}
                    </div>
                    <div>
                      <p className="font-medium">Level {profile.level}</p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">
                        {profile.totalXp} XP
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{levelProgress}%</Badge>
                </div>
                <Progress value={levelProgress} className="h-2" />
              </CardContent>
            </Card>

            {/* Recent Notes */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Recent Notes</CardTitle>
                <Button variant="ghost" size="sm" onClick={openQuickNote}>
                  <Plus className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                {notes.length === 0 ? (
                  <p className="text-sm text-[rgb(var(--muted-foreground))] text-center py-4">
                    No notes yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {notes.slice(0, 3).map((note) => (
                      <div
                        key={note.id}
                        className="flex items-center gap-2 p-2 rounded-md hover:bg-[rgb(var(--muted))] cursor-pointer transition-colors"
                      >
                        <FileText className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
                        <span className="text-sm truncate">{note.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Overdue Tasks Warning */}
        {overdueTasks.length > 0 && (
          <Card className="border-[rgb(var(--destructive)/0.5)] bg-[rgb(var(--destructive)/0.05)]">
            <CardHeader>
              <CardTitle className="text-[rgb(var(--destructive))] flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Overdue Tasks
              </CardTitle>
              <CardDescription>
                {overdueTasks.length} task{overdueTasks.length > 1 ? 's' : ''} past deadline
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {overdueTasks.slice(0, 5).map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onComplete={completeTask}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </WorkspaceShell>
  );
}
