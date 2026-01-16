// ============================================================================
// COGNITIVE OS — COMMAND PALETTE
// Global command search with keyboard navigation
// ============================================================================

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Search,
  Home,
  CheckSquare,
  Calendar,
  FileText,
  FolderOpen,
  BarChart3,
  Settings,
  Plus,
  Timer,
  Moon,
  Sun,
  Palette,
  Zap,
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useWorkspaceStore, useUserStore, useTimerStore, BUILT_IN_MODES } from '@/lib/stores';

// ============================================================================
// COMMAND GROUPS
// ============================================================================

interface CommandItemData {
  id: string;
  label: string;
  icon: React.ElementType;
  shortcut?: string;
  action: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function CommandPalette() {
  const router = useRouter();
  const {
    commandPaletteOpen,
    closeCommandPalette,
    openQuickTask,
    openQuickNote,
  } = useWorkspaceStore();
  const { setTheme } = useUserStore();
  const { setActiveMode, startTimer } = useTimerStore();

  const [search, setSearch] = React.useState('');

  // Keyboard shortcut to open command palette
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        useWorkspaceStore.getState().toggleCommandPalette();
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = React.useCallback(
    (command: () => void) => {
      closeCommandPalette();
      command();
    },
    [closeCommandPalette]
  );

  // Navigation commands
  const navigationCommands: CommandItemData[] = [
    {
      id: 'home',
      label: 'Go to Home',
      icon: Home,
      shortcut: 'G H',
      action: () => router.push('/'),
    },
    {
      id: 'planner',
      label: 'Go to Planner',
      icon: CheckSquare,
      shortcut: 'G P',
      action: () => router.push('/planner'),
    },
    {
      id: 'calendar',
      label: 'Go to Calendar',
      icon: Calendar,
      shortcut: 'G C',
      action: () => router.push('/calendar'),
    },
    {
      id: 'notes',
      label: 'Go to Notes',
      icon: FileText,
      shortcut: 'G N',
      action: () => router.push('/notes'),
    },
    {
      id: 'resources',
      label: 'Go to Resources',
      icon: FolderOpen,
      shortcut: 'G R',
      action: () => router.push('/resources'),
    },
    {
      id: 'analytics',
      label: 'Go to Analytics',
      icon: BarChart3,
      shortcut: 'G A',
      action: () => router.push('/analytics'),
    },
    {
      id: 'settings',
      label: 'Go to Settings',
      icon: Settings,
      shortcut: 'G S',
      action: () => router.push('/settings'),
    },
  ];

  // Create commands
  const createCommands: CommandItemData[] = [
    {
      id: 'new-task',
      label: 'Create New Task',
      icon: Plus,
      shortcut: '⌘⇧T',
      action: () => openQuickTask(),
    },
    {
      id: 'new-note',
      label: 'Create New Note',
      icon: Plus,
      shortcut: '⌘⇧N',
      action: () => openQuickNote(),
    },
  ];

  // Timer commands
  const timerCommands: CommandItemData[] = [
    {
      id: 'start-timer',
      label: 'Start Focus Session',
      icon: Timer,
      shortcut: '⌘⇧S',
      action: () => startTimer(),
    },
    ...BUILT_IN_MODES.map((mode) => ({
      id: `mode-${mode.id}`,
      label: `Switch to ${mode.name} Mode`,
      icon: Zap,
      action: () => setActiveMode(mode.id),
    })),
  ];

  // Theme commands
  const themeCommands: CommandItemData[] = [
    {
      id: 'theme-dark',
      label: 'Switch to Dark Theme',
      icon: Moon,
      action: () => setTheme('dark'),
    },
    {
      id: 'theme-light',
      label: 'Switch to Light Theme',
      icon: Sun,
      action: () => setTheme('light'),
    },
    {
      id: 'theme-terminal',
      label: 'Switch to Terminal Theme',
      icon: Palette,
      action: () => setTheme('terminal'),
    },
    {
      id: 'theme-high-contrast',
      label: 'Switch to High Contrast Theme',
      icon: Palette,
      action: () => setTheme('high-contrast'),
    },
  ];

  return (
    <Dialog open={commandPaletteOpen} onOpenChange={closeCommandPalette}>
      <DialogContent className="overflow-hidden p-0 shadow-lg max-w-[640px]">
        <Command
          className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[rgb(var(--muted-foreground))] [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5"
        >
          <div className="flex items-center border-b border-[rgb(var(--border))] px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              placeholder="Type a command or search..."
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-[rgb(var(--muted-foreground))] disabled:cursor-not-allowed disabled:opacity-50"
              value={search}
              onValueChange={setSearch}
            />
          </div>
          <Command.List className="max-h-[400px] overflow-y-auto overflow-x-hidden p-2">
            <Command.Empty className="py-6 text-center text-sm text-[rgb(var(--muted-foreground))]">
              No results found.
            </Command.Empty>

            {/* Navigation */}
            <Command.Group heading="Navigation">
              {navigationCommands.map((cmd) => (
                <Command.Item
                  key={cmd.id}
                  value={cmd.label}
                  onSelect={() => runCommand(cmd.action)}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-[rgb(var(--accent))] data-[selected=true]:text-[rgb(var(--accent-foreground))]"
                >
                  <cmd.icon className="mr-2 h-4 w-4" />
                  <span>{cmd.label}</span>
                  {cmd.shortcut && (
                    <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))] px-1.5 font-mono text-[10px] font-medium opacity-100">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </Command.Item>
              ))}
            </Command.Group>

            {/* Create */}
            <Command.Group heading="Create">
              {createCommands.map((cmd) => (
                <Command.Item
                  key={cmd.id}
                  value={cmd.label}
                  onSelect={() => runCommand(cmd.action)}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-[rgb(var(--accent))] data-[selected=true]:text-[rgb(var(--accent-foreground))]"
                >
                  <cmd.icon className="mr-2 h-4 w-4" />
                  <span>{cmd.label}</span>
                  {cmd.shortcut && (
                    <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))] px-1.5 font-mono text-[10px] font-medium opacity-100">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </Command.Item>
              ))}
            </Command.Group>

            {/* Timer */}
            <Command.Group heading="Timer & Modes">
              {timerCommands.map((cmd) => (
                <Command.Item
                  key={cmd.id}
                  value={cmd.label}
                  onSelect={() => runCommand(cmd.action)}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-[rgb(var(--accent))] data-[selected=true]:text-[rgb(var(--accent-foreground))]"
                >
                  <cmd.icon className="mr-2 h-4 w-4" />
                  <span>{cmd.label}</span>
                  {cmd.shortcut && (
                    <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))] px-1.5 font-mono text-[10px] font-medium opacity-100">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </Command.Item>
              ))}
            </Command.Group>

            {/* Themes */}
            <Command.Group heading="Appearance">
              {themeCommands.map((cmd) => (
                <Command.Item
                  key={cmd.id}
                  value={cmd.label}
                  onSelect={() => runCommand(cmd.action)}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-[rgb(var(--accent))] data-[selected=true]:text-[rgb(var(--accent-foreground))]"
                >
                  <cmd.icon className="mr-2 h-4 w-4" />
                  <span>{cmd.label}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-[rgb(var(--border))] p-2 text-xs text-[rgb(var(--muted-foreground))]">
            <div className="flex items-center gap-2">
              <kbd className="px-1.5 py-0.5 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))]">
                ↵
              </kbd>
              <span>to select</span>
              <kbd className="px-1.5 py-0.5 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))]">
                ↑↓
              </kbd>
              <span>to navigate</span>
              <kbd className="px-1.5 py-0.5 rounded border border-[rgb(var(--border))] bg-[rgb(var(--muted))]">
                esc
              </kbd>
              <span>to close</span>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
