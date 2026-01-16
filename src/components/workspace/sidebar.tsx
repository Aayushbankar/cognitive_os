// ============================================================================
// COGNITIVE OS — SIDEBAR COMPONENT
// Main navigation sidebar with collapsible sections
// ============================================================================

'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  CheckSquare,
  FileText,
  FolderOpen,
  Home,
  BarChart3,
  Settings,
  Timer,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Star,
  Clock,
  Flame,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { useWorkspaceStore, useUserStore, useTimerStore } from '@/lib/stores';

// ============================================================================
// NAVIGATION ITEMS
// ============================================================================

const navItems = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    href: '/',
  },
  {
    id: 'planner',
    label: 'Planner',
    icon: CheckSquare,
    href: '/planner',
    badge: 'tasks',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    href: '/calendar',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: FileText,
    href: '/notes',
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: FolderOpen,
    href: '/resources',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    href: '/analytics',
  },
];

const bottomItems = [
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    href: '/settings',
  },
];

// ============================================================================
// COMPONENT
// ============================================================================

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, sidebarWidth, toggleSidebar, openCommandPalette, openQuickTask } = useWorkspaceStore();
  const { profile, getLevelProgress } = useUserStore();
  const { todayFocusMinutes, todayCompletedSessions } = useTimerStore();

  const levelProgress = getLevelProgress();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'flex flex-col border-r border-[rgb(var(--border))] bg-[rgb(var(--card))] transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-[280px]'
        )}
        style={{ width: sidebarCollapsed ? 64 : sidebarWidth }}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-[rgb(var(--border))] px-3">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-[rgb(var(--primary))] flex items-center justify-center">
                <span className="text-sm font-bold text-[rgb(var(--primary-foreground))]">C</span>
              </div>
              <span className="font-semibold text-sm">Cognitive OS</span>
            </div>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleSidebar}
                className="h-8 w-8"
              >
                {sidebarCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Quick Actions */}
        {!sidebarCollapsed && (
          <div className="p-3 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-2 h-9"
              onClick={openCommandPalette}
            >
              <Search className="h-4 w-4" />
              <span className="text-sm text-[rgb(var(--muted-foreground))]">Search...</span>
              <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))] px-1.5 font-mono text-[10px] font-medium opacity-100">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start gap-2 h-9"
              onClick={openQuickTask}
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm">New Task</span>
            </Button>
          </div>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3">
          <nav className="space-y-1 py-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;

              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))]'
                          : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--accent)/0.1)] hover:text-[rgb(var(--foreground))]',
                        sidebarCollapsed && 'justify-center px-2'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  </TooltipTrigger>
                  {sidebarCollapsed && (
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </nav>

          {/* Favorites Section */}
          {!sidebarCollapsed && (
            <div className="py-4">
              <div className="flex items-center gap-2 px-3 py-2">
                <Star className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
                <span className="text-xs font-medium text-[rgb(var(--muted-foreground))] uppercase tracking-wider">
                  Favorites
                </span>
              </div>
              <div className="px-3 py-2 text-sm text-[rgb(var(--muted-foreground))]">
                No favorites yet
              </div>
            </div>
          )}

          {/* Recent Section */}
          {!sidebarCollapsed && (
            <div className="py-4">
              <div className="flex items-center gap-2 px-3 py-2">
                <Clock className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
                <span className="text-xs font-medium text-[rgb(var(--muted-foreground))] uppercase tracking-wider">
                  Recent
                </span>
              </div>
              <div className="px-3 py-2 text-sm text-[rgb(var(--muted-foreground))]">
                No recent items
              </div>
            </div>
          )}
        </ScrollArea>

        {/* Today's Stats */}
        {!sidebarCollapsed && (
          <div className="border-t border-[rgb(var(--border))] p-3 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
                <span className="text-[rgb(var(--muted-foreground))]">Today</span>
              </div>
              <span className="font-medium">{todayFocusMinutes}m</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[rgb(var(--warning))]" />
                <span className="text-[rgb(var(--muted-foreground))]">Streak</span>
              </div>
              <span className="font-medium">{profile.currentStreak} days</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[rgb(var(--primary))]" />
                <span className="text-[rgb(var(--muted-foreground))]">Sessions</span>
              </div>
              <span className="font-medium">{todayCompletedSessions}</span>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="border-t border-[rgb(var(--border))] p-3">
          {bottomItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[rgb(var(--secondary))] text-[rgb(var(--foreground))]'
                        : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--accent)/0.1)] hover:text-[rgb(var(--foreground))]',
                      sidebarCollapsed && 'justify-center px-2'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </Link>
                </TooltipTrigger>
                {sidebarCollapsed && (
                  <TooltipContent side="right">{item.label}</TooltipContent>
                )}
              </Tooltip>
            );
          })}
        </div>

        {/* User Level */}
        {!sidebarCollapsed && (
          <div className="border-t border-[rgb(var(--border))] p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[rgb(var(--muted-foreground))]">
                Level {profile.level}
              </span>
              <span className="text-xs text-[rgb(var(--muted-foreground))]">
                {profile.totalXp} XP
              </span>
            </div>
            <Progress value={levelProgress} className="h-1.5" />
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}
