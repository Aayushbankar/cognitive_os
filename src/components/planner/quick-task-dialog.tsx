// ============================================================================
// COGNITIVE OS — QUICK TASK DIALOG
// Modal for quickly creating a new task
// ============================================================================

'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useWorkspaceStore, useTaskStore } from '@/lib/stores';
import type { TaskPriority, EnergyLevel, Difficulty } from '@/types';

export function QuickTaskDialog() {
  const { quickTaskOpen, closeQuickTask } = useWorkspaceStore();
  const { createTask } = useTaskStore();

  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [priority, setPriority] = React.useState<TaskPriority>('medium');
  const [energyLevel, setEnergyLevel] = React.useState<EnergyLevel>('medium');
  const [difficulty, setDifficulty] = React.useState<Difficulty>(3);
  const [estimatedMinutes, setEstimatedMinutes] = React.useState(30);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        energyLevel,
        difficulty,
        estimatedMinutes,
      });

      // Reset form
      setTitle('');
      setDescription('');
      setPriority('medium');
      setEnergyLevel('medium');
      setDifficulty(3);
      setEstimatedMinutes(30);
      closeQuickTask();
    } catch (error) {
      console.error('Failed to create task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Focus input on open
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (quickTaskOpen) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [quickTaskOpen]);

  return (
    <Dialog open={quickTaskOpen} onOpenChange={closeQuickTask}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Input
                ref={inputRef}
                placeholder="Task title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-medium"
              />
            </div>

            <div className="space-y-2">
              <Textarea
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[rgb(var(--muted-foreground))]">
                  Priority
                </label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as TaskPriority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">🔴 Critical</SelectItem>
                    <SelectItem value="high">🟠 High</SelectItem>
                    <SelectItem value="medium">🟡 Medium</SelectItem>
                    <SelectItem value="low">🟢 Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-[rgb(var(--muted-foreground))]">
                  Energy Level
                </label>
                <Select
                  value={energyLevel}
                  onValueChange={(v) => setEnergyLevel(v as EnergyLevel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">⚡ High Energy</SelectItem>
                    <SelectItem value="medium">💪 Medium Energy</SelectItem>
                    <SelectItem value="low">🌙 Low Energy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[rgb(var(--muted-foreground))]">
                  Difficulty (1-5)
                </label>
                <Select
                  value={String(difficulty)}
                  onValueChange={(v) => setDifficulty(Number(v) as Difficulty)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 - Very Easy</SelectItem>
                    <SelectItem value="2">2 - Easy</SelectItem>
                    <SelectItem value="3">3 - Medium</SelectItem>
                    <SelectItem value="4">4 - Hard</SelectItem>
                    <SelectItem value="5">5 - Very Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-[rgb(var(--muted-foreground))]">
                  Estimated Time
                </label>
                <Select
                  value={String(estimatedMinutes)}
                  onValueChange={(v) => setEstimatedMinutes(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="180">3 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeQuickTask}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
