// ============================================================================
// COGNITIVE OS — CALENDAR PAGE
// Calendar view for task scheduling
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTaskStore, useWorkspaceStore } from '@/lib/stores';

// ============================================================================
// CALENDAR GRID
// ============================================================================

interface DayProps {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  tasks: { id: string; title: string; priority: string }[];
}

function Day({ date, isCurrentMonth, isToday, tasks }: DayProps) {
  const priorityColors: Record<string, string> = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#facc15',
    low: '#22c55e',
  };

  return (
    <div
      className={cn(
        'min-h-[100px] p-2 border-r border-b border-[rgb(var(--border))]',
        !isCurrentMonth && 'bg-[rgb(var(--muted)/0.3)]',
        isToday && 'bg-[rgb(var(--primary)/0.05)]'
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={cn(
            'text-sm font-medium',
            !isCurrentMonth && 'text-[rgb(var(--muted-foreground))]',
            isToday &&
              'bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] h-6 w-6 rounded-full flex items-center justify-center'
          )}
        >
          {date.getDate()}
        </span>
      </div>
      <div className="space-y-1">
        {tasks.slice(0, 3).map((task) => (
          <div
            key={task.id}
            className="text-xs p-1 rounded truncate"
            style={{
              backgroundColor: `${priorityColors[task.priority]}15`,
              borderLeft: `2px solid ${priorityColors[task.priority]}`,
            }}
          >
            {task.title}
          </div>
        ))}
        {tasks.length > 3 && (
          <div className="text-xs text-[rgb(var(--muted-foreground))]">
            +{tasks.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function CalendarPage() {
  const { tasks, loadTasks } = useTaskStore();
  const { setBreadcrumbs, openQuickTask } = useWorkspaceStore();

  const [currentDate, setCurrentDate] = React.useState(new Date());

  React.useEffect(() => {
    loadTasks();
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    ]);
  }, [loadTasks, setBreadcrumbs]);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days: DayProps[] = [];

    // Previous month days
    const prevMonth = new Date(year, month, 0);
    const prevMonthDays = prevMonth.getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      const day = prevMonthDays - i;
      const d = new Date(year, month - 1, day);
      days.push({
        date: d,
        isCurrentMonth: false,
        isToday: false,
        tasks: getTasksForDate(d),
      });
    }

    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push({
        date: d,
        isCurrentMonth: true,
        isToday:
          d.getDate() === today.getDate() &&
          d.getMonth() === today.getMonth() &&
          d.getFullYear() === today.getFullYear(),
        tasks: getTasksForDate(d),
      });
    }

    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        isCurrentMonth: false,
        isToday: false,
        tasks: getTasksForDate(d),
      });
    }

    return days;
  };

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    if (!dateStr) return [];
    return tasks.filter((task) => {
      if (task.deadline) {
        return task.deadline.startsWith(dateStr);
      }
      if (task.scheduledStart) {
        return task.scheduledStart.startsWith(dateStr);
      }
      return false;
    });
  };

  const days = getDaysInMonth(currentDate);

  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <WorkspaceShell>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--border))]">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h1>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={goToPrevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToToday}>
                Today
              </Button>
              <Button variant="outline" size="icon-sm" onClick={goToNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button onClick={openQuickTask}>
            <Plus className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 overflow-auto">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b border-[rgb(var(--border))]">
            {daysOfWeek.map((day) => (
              <div
                key={day}
                className="p-2 text-center text-sm font-medium text-[rgb(var(--muted-foreground))] border-r border-[rgb(var(--border))]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7">
            {days.map((day, index) => (
              <Day key={index} {...day} />
            ))}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
