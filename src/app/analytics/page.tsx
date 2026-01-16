// ============================================================================
// COGNITIVE OS — ANALYTICS PAGE
// Performance dashboards and metrics
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Clock,
  CheckSquare,
  Flame,
  Trophy,
  TrendingUp,
  TrendingDown,
  Award,
} from 'lucide-react';
import { cn, getLevelTitle } from '@/lib/utils';
import { useTaskStore, useTimerStore, useUserStore, useWorkspaceStore } from '@/lib/stores';

// ============================================================================
// METRIC CARD
// ============================================================================

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: { value: number; positive: boolean };
  color: string;
}

function MetricCard({ title, value, subtitle, icon: Icon, trend, color }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-[rgb(var(--muted-foreground))]">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
            {subtitle && (
              <p className="text-sm text-[rgb(var(--muted-foreground))] mt-1">{subtitle}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend.positive ? (
                  <TrendingUp className="h-4 w-4 text-[rgb(var(--success))]" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-[rgb(var(--destructive))]" />
                )}
                <span
                  className={cn(
                    'text-sm font-medium',
                    trend.positive
                      ? 'text-[rgb(var(--success))]'
                      : 'text-[rgb(var(--destructive))]'
                  )}
                >
                  {trend.positive ? '+' : ''}{trend.value}%
                </span>
                <span className="text-xs text-[rgb(var(--muted-foreground))]">vs last week</span>
              </div>
            )}
          </div>
          <div
            className="h-12 w-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon className="h-6 w-6" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// HEATMAP
// ============================================================================

function ActivityHeatmap() {
  // Generate demo data for the last 12 weeks
  const weeks = 12;
  const days = 7;

  const heatmapData = React.useMemo(() => {
    return Array.from({ length: weeks }, () =>
      Array.from({ length: days }, () => Math.floor(Math.random() * 5))
    );
  }, []);

  const getColor = (value: number) => {
    const colors = [
      'rgb(var(--muted))',
      'rgb(var(--success) / 0.2)',
      'rgb(var(--success) / 0.4)',
      'rgb(var(--success) / 0.6)',
      'rgb(var(--success) / 0.8)',
    ];
    return colors[Math.min(value, colors.length - 1)];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Activity</CardTitle>
        <CardDescription>Your focus activity over the past 12 weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          {heatmapData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((value, dayIndex) => (
                <div
                  key={dayIndex}
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: getColor(value) }}
                  title={`${value} sessions`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs text-[rgb(var(--muted-foreground))]">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: getColor(level) }}
            />
          ))}
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// ACHIEVEMENT CARD
// ============================================================================

interface AchievementCardProps {
  achievement: {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: string;
    unlockedAt: string | null;
    progress: number;
    target: number;
  };
}

function AchievementCard({ achievement }: AchievementCardProps) {
  const isUnlocked = achievement.unlockedAt !== null;
  const progressPercent = Math.round((achievement.progress / achievement.target) * 100);

  const rarityColors: Record<string, string> = {
    common: '#9ca3af',
    uncommon: '#22c55e',
    rare: '#3b82f6',
    epic: '#a855f7',
    legendary: '#f59e0b',
  };

  return (
    <div
      className={cn(
        'p-4 rounded-lg border transition-all',
        isUnlocked
          ? 'border-[rgb(var(--primary)/0.5)] bg-[rgb(var(--primary)/0.05)]'
          : 'border-[rgb(var(--border))] bg-[rgb(var(--card))] opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className="h-10 w-10 rounded-lg flex items-center justify-center text-xl"
          style={{
            backgroundColor: isUnlocked ? `${rarityColors[achievement.rarity]}20` : undefined,
          }}
        >
          {isUnlocked ? '✨' : '🔒'}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-sm">{achievement.name}</h4>
            <Badge
              variant="outline"
              className="text-xs capitalize"
              style={{
                borderColor: rarityColors[achievement.rarity],
                color: rarityColors[achievement.rarity],
              }}
            >
              {achievement.rarity}
            </Badge>
          </div>
          <p className="text-xs text-[rgb(var(--muted-foreground))] mt-1">
            {achievement.description}
          </p>
          {!isUnlocked && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[rgb(var(--muted-foreground))]">Progress</span>
                <span>
                  {achievement.progress}/{achievement.target}
                </span>
              </div>
              <Progress value={progressPercent} className="h-1" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function AnalyticsPage() {
  const { tasks } = useTaskStore();
  const { todayFocusMinutes, todayCompletedSessions } = useTimerStore();
  const { profile, getUnlockedAchievements, getLockedAchievements } = useUserStore();
  const { setBreadcrumbs } = useWorkspaceStore();

  const [timeRange, setTimeRange] = React.useState('week');

  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const unlockedAchievements = getUnlockedAchievements();
  const lockedAchievements = getLockedAchievements();

  // Calculate weekly stats (demo data)
  const weeklyFocusHours = Math.round((todayFocusMinutes * 7) / 60);
  const weeklySessions = todayCompletedSessions * 7;

  React.useEffect(() => {
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'analytics', label: 'Analytics', icon: 'bar-chart' },
    ]);
  }, [setBreadcrumbs]);

  return (
    <WorkspaceShell>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Analytics</h1>
            <p className="text-[rgb(var(--muted-foreground))]">
              Track your productivity and progress
            </p>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Primary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Focus Time"
            value={`${weeklyFocusHours}h`}
            subtitle={`${weeklySessions} sessions`}
            icon={Clock}
            trend={{ value: 12, positive: true }}
            color="#facc15"
          />
          <MetricCard
            title="Tasks Completed"
            value={completedTasks}
            subtitle={`${completionRate}% completion rate`}
            icon={CheckSquare}
            trend={{ value: 8, positive: true }}
            color="#3b82f6"
          />
          <MetricCard
            title="Current Streak"
            value={`${profile.currentStreak} days`}
            subtitle={`Best: ${profile.longestStreak} days`}
            icon={Flame}
            color="#f97316"
          />
          <MetricCard
            title="Total XP"
            value={profile.totalXp.toLocaleString()}
            subtitle={`Level ${profile.level} • ${getLevelTitle(profile.level)}`}
            icon={Trophy}
            color="#a855f7"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activity Heatmap */}
          <ActivityHeatmap />

          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Level Progress</CardTitle>
              <CardDescription>Your journey to mastery</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-2xl bg-[rgb(var(--primary))] flex items-center justify-center">
                  <span className="text-2xl font-bold text-[rgb(var(--primary-foreground))]">
                    {profile.level}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-bold">{getLevelTitle(profile.level)}</p>
                  <p className="text-[rgb(var(--muted-foreground))]">
                    {profile.totalXp.toLocaleString()} XP
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((level) => {
                  const xpRequired = level * (level + 1) * 50;
                  const isCompleted = profile.level >= level;
                  const isCurrent = profile.level === level - 1;

                  return (
                    <div key={level} className="flex items-center gap-3">
                      <div
                        className={cn(
                          'h-8 w-8 rounded-lg flex items-center justify-center text-sm font-medium',
                          isCompleted
                            ? 'bg-[rgb(var(--success))] text-white'
                            : isCurrent
                            ? 'bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))]'
                            : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                        )}
                      >
                        {level}
                      </div>
                      <div className="flex-1">
                        <Progress
                          value={isCompleted ? 100 : isCurrent ? 50 : 0}
                          className="h-2"
                        />
                      </div>
                      <span className="text-sm text-[rgb(var(--muted-foreground))] w-20 text-right">
                        {xpRequired} XP
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Achievements
                </CardTitle>
                <CardDescription>
                  {unlockedAchievements.length} of {unlockedAchievements.length + lockedAchievements.length} unlocked
                </CardDescription>
              </div>
              <Badge variant="secondary">
                {Math.round(
                  (unlockedAchievements.length /
                    (unlockedAchievements.length + lockedAchievements.length)) *
                    100
                )}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="unlocked">
              <TabsList>
                <TabsTrigger value="unlocked">
                  Unlocked ({unlockedAchievements.length})
                </TabsTrigger>
                <TabsTrigger value="locked">
                  Locked ({lockedAchievements.length})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="unlocked" className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unlockedAchievements.length === 0 ? (
                    <p className="text-[rgb(var(--muted-foreground))] col-span-full text-center py-8">
                      Complete tasks and focus sessions to unlock achievements!
                    </p>
                  ) : (
                    unlockedAchievements.map((achievement) => (
                      <AchievementCard key={achievement.id} achievement={achievement} />
                    ))
                  )}
                </div>
              </TabsContent>
              <TabsContent value="locked" className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {lockedAchievements.map((achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
