// ============================================================================
// COGNITIVE OS — TOPBAR COMPONENT
// Top navigation with breadcrumbs, timer, and user menu
// ============================================================================

'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Play,
  Pause,
  Square,
  SkipForward,
  Bell,
  LogOut,
  Settings,
  Palette,
} from 'lucide-react';
import { cn, formatTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { useWorkspaceStore, useTimerStore, useUserStore, BUILT_IN_MODES } from '@/lib/stores';
import type { ThemeId } from '@/types';

// ============================================================================
// THEME OPTIONS
// ============================================================================

const themes: { id: ThemeId; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'low-contrast', label: 'Low Contrast' },
  { id: 'high-contrast', label: 'High Contrast' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'grayscale', label: 'Grayscale' },
  { id: 'print', label: 'Print' },
  { id: 'distraction-free', label: 'Distraction Free' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export function Topbar() {
  const { breadcrumbs } = useWorkspaceStore();
  const { profile, settings, setTheme } = useUserStore();
  const {
    timerState,
    remainingSeconds,
    activeModeId,
    currentSessionNumber,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    skipToBreak,
    skipBreak,
    setActiveMode,
    getActiveMode,
  } = useTimerStore();

  const activeMode = getActiveMode();
  const totalSeconds = activeMode.config.defaultDuration;
  const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;
  const isBreak = timerState === 'break' || timerState === 'longBreak';

  // Timer tick effect
  React.useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (timerState === 'running' || timerState === 'break' || timerState === 'longBreak') {
      interval = setInterval(() => {
        useTimerStore.getState().tick();
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerState]);

  // Apply theme
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  return (
    <TooltipProvider delayDuration={0}>
      <header className="flex h-14 items-center justify-between border-b border-[rgb(var(--border))] bg-[rgb(var(--card))] px-4">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.id}>
              {index > 0 && (
                <ChevronRight className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[rgb(var(--foreground))] font-medium">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Center: Timer */}
        <div className="flex items-center gap-4">
          {/* Mode Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeMode.color }}
                />
                <span className="text-sm font-medium">{activeMode.name}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center">
              <DropdownMenuLabel>Focus Mode</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {BUILT_IN_MODES.map((mode) => (
                <DropdownMenuItem
                  key={mode.id}
                  onClick={() => setActiveMode(mode.id)}
                  className="gap-2"
                >
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: mode.color }}
                  />
                  <span>{mode.name}</span>
                  {mode.id === activeModeId && (
                    <Badge variant="secondary" className="ml-auto text-xs">
                      Active
                    </Badge>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Timer Display */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className={cn(
                  'flex items-center gap-2 rounded-full px-4 py-2 font-mono text-lg tabular-nums',
                  isBreak
                    ? 'bg-[rgb(var(--success)/0.1)] text-[rgb(var(--success))]'
                    : timerState === 'running'
                    ? 'bg-[rgb(var(--primary)/0.1)] text-[rgb(var(--primary))]'
                    : 'bg-[rgb(var(--secondary))]'
                )}
              >
                <span className="min-w-[80px] text-center">
                  {formatTime(remainingSeconds)}
                </span>
              </div>
              {(timerState === 'running' || isBreak) && (
                <Progress
                  value={isBreak ? 100 - progress : progress}
                  className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                  indicatorClassName={isBreak ? 'bg-[rgb(var(--success))]' : ''}
                />
              )}
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-1">
              {timerState === 'idle' && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={startTimer}
                      className="text-[rgb(var(--success))]"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Start session</TooltipContent>
                </Tooltip>
              )}

              {timerState === 'running' && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={pauseTimer}
                        className="text-[rgb(var(--warning))]"
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Pause</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={skipToBreak}
                      >
                        <SkipForward className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Skip to break</TooltipContent>
                  </Tooltip>
                </>
              )}

              {timerState === 'paused' && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={resumeTimer}
                        className="text-[rgb(var(--success))]"
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Resume</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={stopTimer}
                        className="text-[rgb(var(--destructive))]"
                      >
                        <Square className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Stop</TooltipContent>
                  </Tooltip>
                </>
              )}

              {isBreak && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon-sm" onClick={skipBreak}>
                      <SkipForward className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Skip break</TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Session Count */}
            <Badge variant="outline" className="text-xs">
              #{currentSessionNumber}
            </Badge>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm">
                <Bell className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Notifications</TooltipContent>
          </Tooltip>

          {/* Theme Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm">
                <Palette className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Theme</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={settings.theme}
                onValueChange={(value) => setTheme(value as ThemeId)}
              >
                {themes.map((theme) => (
                  <DropdownMenuRadioItem key={theme.id} value={theme.id}>
                    {theme.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm">
                <div className="h-6 w-6 rounded-full bg-[rgb(var(--primary))] flex items-center justify-center">
                  <span className="text-xs font-medium text-[rgb(var(--primary-foreground))]">
                    {profile.displayName.charAt(0).toUpperCase()}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{profile.displayName}</span>
                  <span className="text-xs font-normal text-[rgb(var(--muted-foreground))]">
                    Level {profile.level} • {profile.totalXp} XP
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-[rgb(var(--destructive))]">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </TooltipProvider>
  );
}
