// ============================================================================
// COGNITIVE OS — QUICK NOTE DIALOG
// Modal for quickly creating a new note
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
import { useWorkspaceStore, useNoteStore } from '@/lib/stores';

export function QuickNoteDialog() {
  const { quickNoteOpen, closeQuickNote } = useWorkspaceStore();
  const { createNote } = useNoteStore();

  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await createNote({
        title: title.trim(),
        content: content.trim(),
      });

      // Reset form
      setTitle('');
      setContent('');
      closeQuickNote();
    } catch (error) {
      console.error('Failed to create note:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Focus input on open
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (quickNoteOpen) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [quickNoteOpen]);

  return (
    <Dialog open={quickNoteOpen} onOpenChange={closeQuickNote}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Note</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Input
                ref={inputRef}
                placeholder="Note title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-medium"
              />
            </div>

            <div className="space-y-2">
              <Textarea
                placeholder="Start writing... (supports Markdown)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={10}
                className="font-mono text-sm"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeQuickNote}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Note'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
