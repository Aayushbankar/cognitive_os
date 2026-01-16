// ============================================================================
// COGNITIVE OS — NOTES PAGE
// Notes management with folder tree and editor
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  FileText,
  MoreHorizontal,
  Star,
  StarOff,
  Trash2,
  Copy,
  Link,
  Clock,
  Hash,
} from 'lucide-react';
import { cn, getRelativeTime } from '@/lib/utils';
import { useNoteStore, useWorkspaceStore } from '@/lib/stores';
import type { Note } from '@/types';

// ============================================================================
// NOTE CARD COMPONENT
// ============================================================================

interface NoteCardProps {
  note: Note;
  isSelected: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
}

function NoteCard({
  note,
  isSelected,
  onSelect,
  onToggleFavorite,
  onDelete,
}: NoteCardProps) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        'group relative p-4 rounded-lg border cursor-pointer transition-all',
        isSelected
          ? 'border-[rgb(var(--primary))] bg-[rgb(var(--primary)/0.05)]'
          : 'border-[rgb(var(--border))] hover:border-[rgb(var(--primary)/0.5)] bg-[rgb(var(--card))]'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
          <h3 className="font-medium text-sm truncate">{note.title}</h3>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            {note.isFavorite ? (
              <Star className="h-3 w-3 fill-[rgb(var(--warning))] text-[rgb(var(--warning))]" />
            ) : (
              <StarOff className="h-3 w-3" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-6 w-6"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[rgb(var(--destructive))]"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {note.content && (
        <p className="text-xs text-[rgb(var(--muted-foreground))] mt-2 line-clamp-2">
          {note.content.slice(0, 150)}
        </p>
      )}

      <div className="flex items-center gap-3 mt-3">
        <div className="flex items-center gap-1 text-xs text-[rgb(var(--muted-foreground))]">
          <Clock className="h-3 w-3" />
          {getRelativeTime(note.updatedAt)}
        </div>
        {note.tags.length > 0 && (
          <div className="flex items-center gap-1">
            {note.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs px-1.5">
                <Hash className="h-2 w-2 mr-0.5" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
        {note.backlinks.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-[rgb(var(--muted-foreground))]">
            <Link className="h-3 w-3" />
            {note.backlinks.length}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// NOTE EDITOR COMPONENT
// ============================================================================

interface NoteEditorProps {
  note: Note;
  onUpdate: (updates: Partial<Note>) => void;
}

function NoteEditor({ note, onUpdate }: NoteEditorProps) {
  const [title, setTitle] = React.useState(note.title);
  const [content, setContent] = React.useState(note.content);

  // Debounce save
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (title !== note.title || content !== note.content) {
        onUpdate({ title, content });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [title, content, note.title, note.content, onUpdate]);

  // Reset when note changes
  React.useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
  }, [note.id, note.title, note.content]);

  return (
    <div className="flex flex-col h-full">
      {/* Title */}
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Untitled"
        className="text-2xl font-bold border-none focus-visible:ring-0 px-0 h-auto py-4"
      />

      {/* Metadata */}
      <div className="flex items-center gap-4 py-2 text-sm text-[rgb(var(--muted-foreground))] border-b border-[rgb(var(--border))]">
        <span>Last edited {getRelativeTime(note.updatedAt)}</span>
        {note.tags.length > 0 && (
          <div className="flex items-center gap-1">
            {note.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Start writing..."
        className="flex-1 mt-4 border-none focus-visible:ring-0 px-0 resize-none font-mono text-sm"
      />

      {/* Backlinks */}
      {note.backlinks.length > 0 && (
        <div className="mt-4 p-4 rounded-lg bg-[rgb(var(--muted))]">
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            <Link className="h-4 w-4" />
            Backlinks ({note.backlinks.length})
          </h4>
          <div className="space-y-1">
            {note.backlinks.map((linkId) => (
              <div
                key={linkId}
                className="text-sm text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] cursor-pointer"
              >
                Linked note
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function NotesPage() {
  const {
    notes,
    loadNotes,
    loadFolders,
    createNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    selectedNoteId,
    selectNote,
    getFilteredNotes,
    filters,
    setFilter,
  } = useNoteStore();
  const { setBreadcrumbs } = useWorkspaceStore();

  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredNotes = getFilteredNotes();
  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  // Filter by search
  const displayedNotes = React.useMemo(() => {
    if (!searchQuery) return filteredNotes;
    const query = searchQuery.toLowerCase();
    return filteredNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(query) ||
        n.content.toLowerCase().includes(query)
    );
  }, [filteredNotes, searchQuery]);

  // Load data on mount
  React.useEffect(() => {
    loadNotes();
    loadFolders();
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'notes', label: 'Notes', icon: 'file-text' },
    ]);
  }, [loadNotes, loadFolders, setBreadcrumbs]);

  const handleCreateNote = async () => {
    const note = await createNote({ title: 'Untitled' });
    selectNote(note.id);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this note?')) {
      await deleteNote(id);
      if (selectedNoteId === id) {
        selectNote(null);
      }
    }
  };

  return (
    <WorkspaceShell>
      <div className="flex h-full">
        {/* Sidebar - Note List */}
        <div className="w-80 border-r border-[rgb(var(--border))] flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-[rgb(var(--border))]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Notes</h2>
              <Button size="icon-sm" onClick={handleCreateNote}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[rgb(var(--muted-foreground))]" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 p-2 border-b border-[rgb(var(--border))]">
            <Button
              variant={filters.folderId === 'all' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilter('folderId', 'all')}
            >
              All
            </Button>
            <Button
              variant={filters.favorites ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilter('favorites', !filters.favorites)}
            >
              <Star className="h-3 w-3 mr-1" />
              Favorites
            </Button>
          </div>

          {/* Note List */}
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-2">
              {displayedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isSelected={note.id === selectedNoteId}
                  onSelect={() => selectNote(note.id)}
                  onToggleFavorite={() => toggleFavorite(note.id)}
                  onDelete={() => handleDelete(note.id)}
                />
              ))}
              {displayedNotes.length === 0 && (
                <div className="text-center py-8 text-sm text-[rgb(var(--muted-foreground))]">
                  {searchQuery ? 'No notes found' : 'No notes yet'}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Main Content - Editor */}
        <div className="flex-1 flex flex-col">
          {selectedNote ? (
            <div className="flex-1 p-6 overflow-auto">
              <NoteEditor
                note={selectedNote}
                onUpdate={(updates) => updateNote(selectedNote.id, updates)}
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FileText className="h-16 w-16 mx-auto mb-4 text-[rgb(var(--muted-foreground))] opacity-50" />
                <h3 className="text-lg font-medium mb-2">No note selected</h3>
                <p className="text-[rgb(var(--muted-foreground))] mb-4">
                  Select a note from the sidebar or create a new one
                </p>
                <Button onClick={handleCreateNote}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Note
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
