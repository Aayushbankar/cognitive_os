// ============================================================================
// COGNITIVE OS — WORKSPACE STORE
// Global workspace state: sidebar, panels, layout, command palette
// ============================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PanelConfig, LayoutPreset, BreadcrumbItem } from '@/types';

// ============================================================================
// TYPES
// ============================================================================

interface WorkspaceState {
  // Sidebar
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  activeSidebarSection: string | null;
  
  // Panels
  panels: Record<string, PanelConfig>;
  activePanels: string[];
  
  // Layout
  activeLayoutPreset: string;
  layoutPresets: LayoutPreset[];
  
  // Navigation
  currentView: string;
  breadcrumbs: BreadcrumbItem[];
  
  // Command palette
  commandPaletteOpen: boolean;
  
  // Quick actions
  quickNoteOpen: boolean;
  quickTaskOpen: boolean;
  
  // Search
  globalSearchOpen: boolean;
  globalSearchQuery: string;
}

interface WorkspaceActions {
  // Sidebar
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  setActiveSidebarSection: (section: string | null) => void;
  
  // Panels
  togglePanel: (panelId: string) => void;
  updatePanelConfig: (panelId: string, config: Partial<PanelConfig>) => void;
  setPanelOrder: (panelId: string, order: number) => void;
  
  // Layout
  setLayoutPreset: (presetId: string) => void;
  saveLayoutPreset: (preset: LayoutPreset) => void;
  deleteLayoutPreset: (presetId: string) => void;
  
  // Navigation
  setCurrentView: (view: string) => void;
  setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void;
  pushBreadcrumb: (item: BreadcrumbItem) => void;
  popBreadcrumb: () => void;
  
  // Command palette
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
  
  // Quick actions
  openQuickNote: () => void;
  closeQuickNote: () => void;
  openQuickTask: () => void;
  closeQuickTask: () => void;
  
  // Search
  openGlobalSearch: () => void;
  closeGlobalSearch: () => void;
  setGlobalSearchQuery: (query: string) => void;
  
  // Reset
  resetWorkspace: () => void;
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const defaultPanels: Record<string, PanelConfig> = {
  sidebar: {
    id: 'sidebar',
    position: 'left',
    width: 280,
    height: 0,
    isVisible: true,
    isCollapsed: false,
    order: 0,
  },
  rightPanel: {
    id: 'rightPanel',
    position: 'right',
    width: 320,
    height: 0,
    isVisible: false,
    isCollapsed: false,
    order: 1,
  },
  bottomPanel: {
    id: 'bottomPanel',
    position: 'bottom',
    width: 0,
    height: 300,
    isVisible: false,
    isCollapsed: false,
    order: 2,
  },
};

const defaultLayoutPresets: LayoutPreset[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Standard layout with sidebar',
    panels: defaultPanels,
    isBuiltIn: true,
  },
  {
    id: 'focus',
    name: 'Focus',
    description: 'Minimal layout for deep work',
    panels: {
      ...defaultPanels,
      sidebar: { ...defaultPanels.sidebar!, isCollapsed: true },
    },
    isBuiltIn: true,
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Expanded layout with notes panel',
    panels: {
      ...defaultPanels,
      rightPanel: { ...defaultPanels.rightPanel!, isVisible: true },
    },
    isBuiltIn: true,
  },
];

const initialState: WorkspaceState = {
  sidebarCollapsed: false,
  sidebarWidth: 280,
  activeSidebarSection: 'planner',
  panels: defaultPanels,
  activePanels: ['sidebar'],
  activeLayoutPreset: 'default',
  layoutPresets: defaultLayoutPresets,
  currentView: 'planner',
  breadcrumbs: [{ id: 'home', label: 'Home', href: '/', icon: 'home' }],
  commandPaletteOpen: false,
  quickNoteOpen: false,
  quickTaskOpen: false,
  globalSearchOpen: false,
  globalSearchQuery: '',
};

// ============================================================================
// STORE
// ============================================================================

export const useWorkspaceStore = create<WorkspaceState & WorkspaceActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Sidebar actions
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarWidth: (width) => set({ sidebarWidth: width }),

      setActiveSidebarSection: (section) =>
        set({ activeSidebarSection: section }),

      // Panel actions
      togglePanel: (panelId) =>
        set((state) => {
          const panel = state.panels[panelId];
          if (!panel) return state;

          const updatedPanels = {
            ...state.panels,
            [panelId]: { ...panel, isVisible: !panel.isVisible },
          };

          const activePanels = panel.isVisible
            ? state.activePanels.filter((id) => id !== panelId)
            : [...state.activePanels, panelId];

          return { panels: updatedPanels, activePanels };
        }),

      updatePanelConfig: (panelId, config) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [panelId]: { ...state.panels[panelId]!, ...config },
          },
        })),

      setPanelOrder: (panelId, order) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [panelId]: { ...state.panels[panelId]!, order },
          },
        })),

      // Layout actions
      setLayoutPreset: (presetId) => {
        const preset = get().layoutPresets.find((p) => p.id === presetId);
        if (preset) {
          set({
            activeLayoutPreset: presetId,
            panels: { ...preset.panels },
          });
        }
      },

      saveLayoutPreset: (preset) =>
        set((state) => {
          const existingIndex = state.layoutPresets.findIndex(
            (p) => p.id === preset.id
          );
          const presets =
            existingIndex >= 0
              ? state.layoutPresets.map((p, i) =>
                  i === existingIndex ? preset : p
                )
              : [...state.layoutPresets, preset];
          return { layoutPresets: presets };
        }),

      deleteLayoutPreset: (presetId) =>
        set((state) => ({
          layoutPresets: state.layoutPresets.filter(
            (p) => p.id !== presetId || p.isBuiltIn
          ),
        })),

      // Navigation actions
      setCurrentView: (view) => set({ currentView: view }),

      setBreadcrumbs: (breadcrumbs) => set({ breadcrumbs }),

      pushBreadcrumb: (item) =>
        set((state) => ({
          breadcrumbs: [...state.breadcrumbs, item],
        })),

      popBreadcrumb: () =>
        set((state) => ({
          breadcrumbs: state.breadcrumbs.slice(0, -1),
        })),

      // Command palette actions
      openCommandPalette: () => set({ commandPaletteOpen: true }),
      closeCommandPalette: () => set({ commandPaletteOpen: false }),
      toggleCommandPalette: () =>
        set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),

      // Quick actions
      openQuickNote: () => set({ quickNoteOpen: true }),
      closeQuickNote: () => set({ quickNoteOpen: false }),
      openQuickTask: () => set({ quickTaskOpen: true }),
      closeQuickTask: () => set({ quickTaskOpen: false }),

      // Search actions
      openGlobalSearch: () => set({ globalSearchOpen: true }),
      closeGlobalSearch: () =>
        set({ globalSearchOpen: false, globalSearchQuery: '' }),
      setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),

      // Reset
      resetWorkspace: () => set(initialState),
    }),
    {
      name: 'cognitive-os:workspace',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        sidebarWidth: state.sidebarWidth,
        panels: state.panels,
        activePanels: state.activePanels,
        activeLayoutPreset: state.activeLayoutPreset,
        layoutPresets: state.layoutPresets.filter((p) => !p.isBuiltIn),
        currentView: state.currentView,
      }),
    }
  )
);
