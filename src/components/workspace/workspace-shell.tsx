// ============================================================================
// COGNITIVE OS — WORKSPACE SHELL
// Main workspace container with sidebar, topbar, and content area
// ============================================================================

'use client';

import * as React from 'react';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { CommandPalette } from './command-palette';
import { QuickTaskDialog } from '@/components/planner/quick-task-dialog';
import { QuickNoteDialog } from '@/components/notes/quick-note-dialog';

interface WorkspaceShellProps {
  children: React.ReactNode;
}

export function WorkspaceShell({ children }: WorkspaceShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[rgb(var(--background))]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <Topbar />

        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-[rgb(var(--background))]">
          {children}
        </main>
      </div>

      {/* Command Palette */}
      <CommandPalette />

      {/* Quick Dialogs */}
      <QuickTaskDialog />
      <QuickNoteDialog />
    </div>
  );
}
