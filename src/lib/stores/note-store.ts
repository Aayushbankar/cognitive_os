// ============================================================================
// COGNITIVE OS — NOTE STORE
// Complete notes management with CRUD, folders, linking, versioning
// ============================================================================

import { create } from 'zustand';
import type { Note, Folder, NoteVersion } from '@/types';
import { dbGetAll, dbPut, dbDelete, generateId, getTimestamp } from '@/lib/db';

// ============================================================================
// TYPES
// ============================================================================

interface NoteFilters {
  folderId: string | 'all' | 'unfiled';
  tags: string[];
  search: string;
  favorites: boolean;
}

interface NoteState {
  notes: Note[];
  folders: Folder[];
  selectedNoteId: string | null;
  editingNoteId: string | null;
  filters: NoteFilters;
  sortBy: 'updated' | 'created' | 'title';
  sortOrder: 'asc' | 'desc';
  isLoading: boolean;
  error: string | null;
  expandedFolders: Set<string>;
}

interface NoteActions {
  // Notes CRUD
  loadNotes: () => Promise<void>;
  createNote: (note: Partial<Note>) => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  duplicateNote: (id: string) => Promise<Note>;
  
  // Folders CRUD
  loadFolders: () => Promise<void>;
  createFolder: (folder: Partial<Folder>) => Promise<Folder>;
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  moveNoteToFolder: (noteId: string, folderId: string | null) => Promise<void>;
  
  // Selection
  selectNote: (id: string | null) => void;
  setEditingNote: (id: string | null) => void;
  
  // Filtering
  setFilter: <K extends keyof NoteFilters>(key: K, value: NoteFilters[K]) => void;
  resetFilters: () => void;
  
  // Sorting
  setSortBy: (sortBy: NoteState['sortBy']) => void;
  toggleSortOrder: () => void;
  
  // Linking
  addLink: (fromNoteId: string, toNoteId: string) => Promise<void>;
  removeLink: (fromNoteId: string, toNoteId: string) => Promise<void>;
  
  // Versioning
  saveVersion: (noteId: string) => Promise<void>;
  restoreVersion: (noteId: string, versionId: string) => Promise<void>;
  
  // Favorites
  toggleFavorite: (noteId: string) => Promise<void>;
  
  // Folder expansion
  toggleFolderExpanded: (folderId: string) => void;
  
  // Helpers
  getNoteById: (id: string) => Note | undefined;
  getFolderById: (id: string) => Folder | undefined;
  getFilteredNotes: () => Note[];
  getNotesByFolder: (folderId: string | null) => Note[];
  getBacklinks: (noteId: string) => Note[];
  getForwardLinks: (noteId: string) => Note[];
  getAllTags: () => string[];
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const defaultFilters: NoteFilters = {
  folderId: 'all',
  tags: [],
  search: '',
  favorites: false,
};

const initialState: NoteState = {
  notes: [],
  folders: [],
  selectedNoteId: null,
  editingNoteId: null,
  filters: defaultFilters,
  sortBy: 'updated',
  sortOrder: 'desc',
  isLoading: false,
  error: null,
  expandedFolders: new Set(),
};

// ============================================================================
// STORE
// ============================================================================

export const useNoteStore = create<NoteState & NoteActions>()((set, get) => ({
  ...initialState,

  // Load all notes
  loadNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const notes = await dbGetAll('notes');
      set({ notes, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load notes', isLoading: false });
      console.error('Failed to load notes:', error);
    }
  },

  // Load all folders
  loadFolders: async () => {
    try {
      const folders = await dbGetAll('folders');
      set({ folders });
    } catch (error) {
      console.error('Failed to load folders:', error);
    }
  },

  // Create note
  createNote: async (noteData) => {
    const now = getTimestamp();
    const note: Note = {
      id: generateId(),
      title: noteData.title ?? 'Untitled Note',
      content: noteData.content ?? '',
      folderId: noteData.folderId ?? null,
      tags: noteData.tags ?? [],
      backlinks: [],
      forwardLinks: noteData.forwardLinks ?? [],
      embeddedTasks: noteData.embeddedTasks ?? [],
      resourceLinks: noteData.resourceLinks ?? [],
      versions: [],
      isFavorite: noteData.isFavorite ?? false,
      createdAt: now,
      updatedAt: now,
    };

    await dbPut('notes', note);
    set((state) => ({ notes: [...state.notes, note] }));

    // Update folder note count
    if (note.folderId) {
      const folder = get().folders.find((f) => f.id === note.folderId);
      if (folder) {
        await get().updateFolder(folder.id, {
          noteCount: folder.noteCount + 1,
        });
      }
    }

    return note;
  },

  // Update note
  updateNote: async (id, updates) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;

    const updatedNote: Note = {
      ...note,
      ...updates,
      updatedAt: getTimestamp(),
    };

    await dbPut('notes', updatedNote);
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? updatedNote : n)),
    }));
  },

  // Delete note
  deleteNote: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;

    // Remove backlinks from other notes
    for (const linkId of note.forwardLinks) {
      const linkedNote = get().notes.find((n) => n.id === linkId);
      if (linkedNote) {
        await get().updateNote(linkId, {
          backlinks: linkedNote.backlinks.filter((bl) => bl !== id),
        });
      }
    }

    await dbDelete('notes', id);
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
      selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
      editingNoteId: state.editingNoteId === id ? null : state.editingNoteId,
    }));

    // Update folder note count
    if (note.folderId) {
      const folder = get().folders.find((f) => f.id === note.folderId);
      if (folder) {
        await get().updateFolder(folder.id, {
          noteCount: Math.max(0, folder.noteCount - 1),
        });
      }
    }
  },

  // Duplicate note
  duplicateNote: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) throw new Error('Note not found');

    return get().createNote({
      ...note,
      title: `${note.title} (Copy)`,
      backlinks: [],
      forwardLinks: [],
      versions: [],
    });
  },

  // Create folder
  createFolder: async (folderData) => {
    const now = getTimestamp();
    const folder: Folder = {
      id: generateId(),
      name: folderData.name ?? 'New Folder',
      parentId: folderData.parentId ?? null,
      children: [],
      noteCount: 0,
      icon: folderData.icon ?? 'folder',
      color: folderData.color ?? '#6b7280',
      isExpanded: true,
      createdAt: now,
      updatedAt: now,
    };

    await dbPut('folders', folder);
    set((state) => ({ folders: [...state.folders, folder] }));

    // Update parent folder children
    if (folder.parentId) {
      const parent = get().folders.find((f) => f.id === folder.parentId);
      if (parent) {
        await get().updateFolder(parent.id, {
          children: [...parent.children, folder.id],
        });
      }
    }

    return folder;
  },

  // Update folder
  updateFolder: async (id, updates) => {
    const folder = get().folders.find((f) => f.id === id);
    if (!folder) return;

    const updatedFolder: Folder = {
      ...folder,
      ...updates,
      updatedAt: getTimestamp(),
    };

    await dbPut('folders', updatedFolder);
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? updatedFolder : f)),
    }));
  },

  // Delete folder
  deleteFolder: async (id) => {
    const folder = get().folders.find((f) => f.id === id);
    if (!folder) return;

    // Move notes to unfiled
    const notesInFolder = get().notes.filter((n) => n.folderId === id);
    for (const note of notesInFolder) {
      await get().updateNote(note.id, { folderId: null });
    }

    // Delete child folders recursively
    for (const childId of folder.children) {
      await get().deleteFolder(childId);
    }

    await dbDelete('folders', id);
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
    }));

    // Update parent folder children
    if (folder.parentId) {
      const parent = get().folders.find((f) => f.id === folder.parentId);
      if (parent) {
        await get().updateFolder(parent.id, {
          children: parent.children.filter((c) => c !== id),
        });
      }
    }
  },

  // Move note to folder
  moveNoteToFolder: async (noteId, folderId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return;

    const oldFolderId = note.folderId;

    await get().updateNote(noteId, { folderId });

    // Update old folder count
    if (oldFolderId) {
      const oldFolder = get().folders.find((f) => f.id === oldFolderId);
      if (oldFolder) {
        await get().updateFolder(oldFolderId, {
          noteCount: Math.max(0, oldFolder.noteCount - 1),
        });
      }
    }

    // Update new folder count
    if (folderId) {
      const newFolder = get().folders.find((f) => f.id === folderId);
      if (newFolder) {
        await get().updateFolder(folderId, {
          noteCount: newFolder.noteCount + 1,
        });
      }
    }
  },

  // Selection
  selectNote: (id) => set({ selectedNoteId: id }),
  setEditingNote: (id) => set({ editingNoteId: id }),

  // Filtering
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  // Sorting
  setSortBy: (sortBy) => set({ sortBy }),
  toggleSortOrder: () =>
    set((state) => ({ sortOrder: state.sortOrder === 'asc' ? 'desc' : 'asc' })),

  // Linking
  addLink: async (fromNoteId, toNoteId) => {
    const fromNote = get().notes.find((n) => n.id === fromNoteId);
    const toNote = get().notes.find((n) => n.id === toNoteId);
    if (!fromNote || !toNote) return;

    await get().updateNote(fromNoteId, {
      forwardLinks: [...new Set([...fromNote.forwardLinks, toNoteId])],
    });
    await get().updateNote(toNoteId, {
      backlinks: [...new Set([...toNote.backlinks, fromNoteId])],
    });
  },

  removeLink: async (fromNoteId, toNoteId) => {
    const fromNote = get().notes.find((n) => n.id === fromNoteId);
    const toNote = get().notes.find((n) => n.id === toNoteId);
    if (!fromNote || !toNote) return;

    await get().updateNote(fromNoteId, {
      forwardLinks: fromNote.forwardLinks.filter((id) => id !== toNoteId),
    });
    await get().updateNote(toNoteId, {
      backlinks: toNote.backlinks.filter((id) => id !== fromNoteId),
    });
  },

  // Versioning
  saveVersion: async (noteId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return;

    const version: NoteVersion = {
      id: generateId(),
      content: note.content,
      timestamp: getTimestamp(),
    };

    // Keep last 50 versions
    const versions = [...note.versions, version].slice(-50);

    await get().updateNote(noteId, { versions });
  },

  restoreVersion: async (noteId, versionId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return;

    const version = note.versions.find((v) => v.id === versionId);
    if (!version) return;

    // Save current as new version before restoring
    await get().saveVersion(noteId);

    await get().updateNote(noteId, { content: version.content });
  },

  // Favorites
  toggleFavorite: async (noteId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return;

    await get().updateNote(noteId, { isFavorite: !note.isFavorite });
  },

  // Folder expansion
  toggleFolderExpanded: (folderId) =>
    set((state) => {
      const expanded = new Set(state.expandedFolders);
      if (expanded.has(folderId)) {
        expanded.delete(folderId);
      } else {
        expanded.add(folderId);
      }
      return { expandedFolders: expanded };
    }),

  // Helpers
  getNoteById: (id) => get().notes.find((n) => n.id === id),
  getFolderById: (id) => get().folders.find((f) => f.id === id),

  getFilteredNotes: () => {
    const { notes, filters, sortBy, sortOrder } = get();

    let filtered = notes.filter((note) => {
      // Folder filter
      if (filters.folderId === 'unfiled' && note.folderId !== null) {
        return false;
      }
      if (
        filters.folderId !== 'all' &&
        filters.folderId !== 'unfiled' &&
        note.folderId !== filters.folderId
      ) {
        return false;
      }

      // Tags filter
      if (
        filters.tags.length > 0 &&
        !filters.tags.some((tag) => note.tags.includes(tag))
      ) {
        return false;
      }

      // Favorites filter
      if (filters.favorites && !note.isFavorite) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        if (
          !note.title.toLowerCase().includes(search) &&
          !note.content.toLowerCase().includes(search)
        ) {
          return false;
        }
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'updated':
          comparison =
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'created':
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  },

  getNotesByFolder: (folderId) =>
    get().notes.filter((n) => n.folderId === folderId),

  getBacklinks: (noteId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return [];
    return note.backlinks
      .map((id) => get().notes.find((n) => n.id === id))
      .filter((n): n is Note => n !== undefined);
  },

  getForwardLinks: (noteId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return [];
    return note.forwardLinks
      .map((id) => get().notes.find((n) => n.id === id))
      .filter((n): n is Note => n !== undefined);
  },

  getAllTags: () => {
    const allTags = get().notes.flatMap((n) => n.tags);
    return [...new Set(allTags)].sort();
  },
}));
