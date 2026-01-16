// ============================================================================
// COGNITIVE OS — SETTINGS PAGE
// User preferences and customization
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Palette,
  User,
  Bell,
  Database,
  Download,
  Trash2,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore, useWorkspaceStore } from '@/lib/stores';
import type { ThemeId, LayoutDensity } from '@/types';

// ============================================================================
// THEME PREVIEW
// ============================================================================

interface ThemePreviewProps {
  id: ThemeId;
  name: string;
  isActive: boolean;
  onSelect: () => void;
}

function ThemePreview({ id, name, isActive, onSelect }: ThemePreviewProps) {
  const themeColors: Record<ThemeId, { bg: string; card: string; accent: string }> = {
    dark: { bg: '#0c0a09', card: '#1c1917', accent: '#facc15' },
    light: { bg: '#ffffff', card: '#f8fafc', accent: '#2563eb' },
    'low-contrast': { bg: '#f5f5f4', card: '#fafaf9', accent: '#78716c' },
    'high-contrast': { bg: '#000000', card: '#000000', accent: '#ffffff' },
    terminal: { bg: '#0d1117', card: '#161b22', accent: '#39d353' },
    grayscale: { bg: '#18181b', card: '#27272a', accent: '#a1a1aa' },
    print: { bg: '#fffbeb', card: '#fef3c7', accent: '#92400e' },
    'distraction-free': { bg: '#1c1917', card: '#1c1917', accent: '#a8a29e' },
  };

  const colors = themeColors[id];

  return (
    <button
      onClick={onSelect}
      className={cn(
        'relative p-3 rounded-lg border-2 transition-all hover:scale-105',
        isActive
          ? 'border-[rgb(var(--primary))] ring-2 ring-[rgb(var(--primary))] ring-offset-2 ring-offset-[rgb(var(--background))]'
          : 'border-[rgb(var(--border))]'
      )}
    >
      <div
        className="w-32 h-20 rounded-md overflow-hidden"
        style={{ backgroundColor: colors.bg }}
      >
        <div className="p-2 space-y-1">
          <div
            className="h-3 w-16 rounded-sm"
            style={{ backgroundColor: colors.card }}
          />
          <div
            className="h-2 w-12 rounded-sm"
            style={{ backgroundColor: colors.accent }}
          />
          <div
            className="h-2 w-20 rounded-sm opacity-50"
            style={{ backgroundColor: colors.card }}
          />
        </div>
      </div>
      <p className="text-xs font-medium mt-2 text-center">{name}</p>
      {isActive && (
        <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[rgb(var(--primary))] flex items-center justify-center">
          <Check className="h-3 w-3 text-[rgb(var(--primary-foreground))]" />
        </div>
      )}
    </button>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function SettingsPage() {
  const {
    profile,
    settings,
    setTheme,
    setDensity,
    setFontFamily,
    setFontScale,
    updateNotifications,
    updateProfile,
    exportData,
    resetAllData,
  } = useUserStore();
  const { setBreadcrumbs } = useWorkspaceStore();

  const [displayName, setDisplayName] = React.useState(profile.displayName);
  const [isSaving, setIsSaving] = React.useState(false);

  const themes: { id: ThemeId; name: string }[] = [
    { id: 'dark', name: 'Dark' },
    { id: 'light', name: 'Light' },
    { id: 'low-contrast', name: 'Low Contrast' },
    { id: 'high-contrast', name: 'High Contrast' },
    { id: 'terminal', name: 'Terminal' },
    { id: 'grayscale', name: 'Grayscale' },
    { id: 'print', name: 'Print' },
    { id: 'distraction-free', name: 'Distraction Free' },
  ];

  const fonts = [
    { id: 'Inter', name: 'Inter' },
    { id: 'system-ui', name: 'System Default' },
    { id: 'JetBrains Mono', name: 'JetBrains Mono' },
    { id: 'Georgia', name: 'Georgia' },
  ];

  React.useEffect(() => {
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ]);
  }, [setBreadcrumbs]);

  const handleSaveProfile = () => {
    setIsSaving(true);
    updateProfile({ displayName });
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cognitive-os-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (
      confirm(
        'Are you sure you want to reset all data? This action cannot be undone.'
      )
    ) {
      resetAllData();
      window.location.reload();
    }
  };

  return (
    <WorkspaceShell>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>

        <Tabs defaultValue="appearance" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="appearance" className="gap-2">
              <Palette className="h-4 w-4" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Database className="h-4 w-4" />
              Data
            </TabsTrigger>
          </TabsList>

          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-6">
            {/* Theme Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Theme</CardTitle>
                <CardDescription>
                  Choose your preferred color scheme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  {themes.map((theme) => (
                    <ThemePreview
                      key={theme.id}
                      id={theme.id}
                      name={theme.name}
                      isActive={settings.theme === theme.id}
                      onSelect={() => setTheme(theme.id)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Density */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Density</CardTitle>
                <CardDescription>
                  Adjust the spacing and size of UI elements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  {(['compact', 'comfortable', 'spacious'] as LayoutDensity[]).map(
                    (density) => (
                      <Button
                        key={density}
                        variant={settings.density === density ? 'default' : 'outline'}
                        onClick={() => setDensity(density)}
                        className="capitalize"
                      >
                        {density}
                      </Button>
                    )
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Typography */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Typography</CardTitle>
                <CardDescription>
                  Customize fonts and text size
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Font Family</label>
                    <Select
                      value={settings.fontFamily}
                      onValueChange={setFontFamily}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fonts.map((font) => (
                          <SelectItem key={font.id} value={font.id}>
                            {font.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Font Scale: {settings.fontScale}x
                    </label>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFontScale(Math.max(0.8, settings.fontScale - 0.1))}
                      >
                        A-
                      </Button>
                      <div className="flex-1 h-2 bg-[rgb(var(--muted))] rounded-full">
                        <div
                          className="h-full bg-[rgb(var(--primary))] rounded-full"
                          style={{ width: `${((settings.fontScale - 0.8) / 0.6) * 100}%` }}
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFontScale(Math.min(1.4, settings.fontScale + 0.1))}
                      >
                        A+
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Profile</CardTitle>
                <CardDescription>
                  Manage your account information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-[rgb(var(--primary))] flex items-center justify-center text-2xl font-bold text-[rgb(var(--primary-foreground))]">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium">{displayName}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Level {profile.level} • {profile.totalXp} XP
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Display Name</label>
                  <div className="flex gap-2">
                    <Input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your name"
                    />
                    <Button onClick={handleSaveProfile} disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-[rgb(var(--muted))]">
                    <p className="text-2xl font-bold">{profile.level}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">Level</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-[rgb(var(--muted))]">
                    <p className="text-2xl font-bold">{profile.totalXp}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">Total XP</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-[rgb(var(--muted))]">
                    <p className="text-2xl font-bold">{profile.currentStreak}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">Current Streak</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-[rgb(var(--muted))]">
                    <p className="text-2xl font-bold">{profile.longestStreak}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">Best Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notifications</CardTitle>
                <CardDescription>
                  Configure how you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Enable Notifications</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Receive notifications for important events
                    </p>
                  </div>
                  <Checkbox
                    checked={settings.notifications.enabled}
                    onCheckedChange={(checked) =>
                      updateNotifications({ enabled: !!checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Timer Alerts</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Get notified when focus sessions end
                    </p>
                  </div>
                  <Checkbox
                    checked={settings.notifications.timerAlerts}
                    onCheckedChange={(checked) =>
                      updateNotifications({ timerAlerts: !!checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Task Reminders</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Reminders for upcoming deadlines
                    </p>
                  </div>
                  <Checkbox
                    checked={settings.notifications.taskReminders}
                    onCheckedChange={(checked) =>
                      updateNotifications({ taskReminders: !!checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Achievement Alerts</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Celebrate when you unlock achievements
                    </p>
                  </div>
                  <Checkbox
                    checked={settings.notifications.achievementAlerts}
                    onCheckedChange={(checked) =>
                      updateNotifications({ achievementAlerts: !!checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Sound Effects</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Play sounds for timer and notifications
                    </p>
                  </div>
                  <Checkbox
                    checked={settings.notifications.soundEnabled}
                    onCheckedChange={(checked) =>
                      updateNotifications({ soundEnabled: !!checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Export Data</CardTitle>
                <CardDescription>
                  Download all your data as a JSON file
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleExport} className="gap-2">
                  <Download className="h-4 w-4" />
                  Export Data
                </Button>
              </CardContent>
            </Card>

            <Card className="border-[rgb(var(--destructive)/0.5)]">
              <CardHeader>
                <CardTitle className="text-lg text-[rgb(var(--destructive))]">
                  Danger Zone
                </CardTitle>
                <CardDescription>
                  Irreversible actions that affect your data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="destructive"
                  onClick={handleReset}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Reset All Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </WorkspaceShell>
  );
}
