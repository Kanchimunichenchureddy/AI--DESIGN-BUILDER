import { create } from 'zustand';

export interface Application {
  id: string;
  name: string;
  description?: string;
  app_type: 'web_app' | 'mobile_app' | 'api' | 'dashboard' | 'landing_page' | 'ecommerce' | 'blog' | 'custom';
  status: 'draft' | 'building' | 'deployed' | 'failed' | 'archived';
  tenant_id: string;
  creator_id: string;
  config?: Record<string, any>;
  components?: Record<string, any>;
  theme?: Record<string, any>;
  slug?: string;
  domain?: string;
  is_public: boolean;
  export_url?: string;
  share_token?: string;
  view_count: number;
  last_accessed?: string;
  ai_prompt?: string;
  generation_model?: string;
  created_at: string;
  updated_at?: string;
  deployed_at?: string;
}

export interface Component {
  id: string;
  name: string;
  type: 'layout' | 'form' | 'data_display' | 'navigation' | 'input' | 'media' | 'chart' | 'custom';
  category: string;
  description?: string;
  properties: Record<string, any>;
  styles: Record<string, any>;
  events: Record<string, any>;
  validation_rules?: Record<string, any>;
  is_public: boolean;
  is_template: boolean;
  usage_count: number;
  tags: string[];
  created_at: string;
  updated_at?: string;
}

interface AppState {
  // Current app being edited
  currentApp: Application | null;
  apps: Application[];
  
  // Component library
  components: Component[];
  selectedComponent: Component | null;
  
  // UI state
  isLoading: boolean;
  isSaving: boolean;
  
  // Actions
  setCurrentApp: (app: Application | null) => void;
  setApps: (apps: Application[]) => void;
  addApp: (app: Application) => void;
  updateApp: (id: string, updates: Partial<Application>) => void;
  removeApp: (id: string) => void;
  
  setComponents: (components: Component[]) => void;
  setSelectedComponent: (component: Component | null) => void;
  addComponent: (component: Component) => void;
  updateComponent: (id: string, updates: Partial<Component>) => void;
  removeComponent: (id: string) => void;
  
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  
  // Computed
  getAppsByStatus: (status: Application['status']) => Application[];
  getComponentsByType: (type: Component['type']) => Component[];
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  currentApp: null,
  apps: [],
  components: [],
  selectedComponent: null,
  isLoading: false,
  isSaving: false,
  
  // App actions
  setCurrentApp: (app) => set({ currentApp: app }),
  
  setApps: (apps) => set({ apps }),
  
  addApp: (app) => set((state) => ({
    apps: [...state.apps, app]
  })),
  
  updateApp: (id, updates) => set((state) => ({
    apps: state.apps.map(app => 
      app.id === id ? { ...app, ...updates } : app
    ),
    currentApp: state.currentApp?.id === id 
      ? { ...state.currentApp, ...updates } 
      : state.currentApp
  })),
  
  removeApp: (id) => set((state) => ({
    apps: state.apps.filter(app => app.id !== id),
    currentApp: state.currentApp?.id === id ? null : state.currentApp
  })),
  
  // Component actions
  setComponents: (components) => set({ components }),
  
  setSelectedComponent: (component) => set({ selectedComponent: component }),
  
  addComponent: (component) => set((state) => ({
    components: [...state.components, component]
  })),
  
  updateComponent: (id, updates) => set((state) => ({
    components: state.components.map(comp => 
      comp.id === id ? { ...comp, ...updates } : comp
    ),
    selectedComponent: state.selectedComponent?.id === id 
      ? { ...state.selectedComponent, ...updates } 
      : state.selectedComponent
  })),
  
  removeComponent: (id) => set((state) => ({
    components: state.components.filter(comp => comp.id !== id),
    selectedComponent: state.selectedComponent?.id === id ? null : state.selectedComponent
  })),
  
  // UI actions
  setLoading: (isLoading) => set({ isLoading }),
  setSaving: (isSaving) => set({ isSaving }),
  
  // Computed functions
  getAppsByStatus: (status) => {
    const { apps } = get();
    return apps.filter(app => app.status === status);
  },
  
  getComponentsByType: (type) => {
    const { components } = get();
    return components.filter(comp => comp.type === type);
  },
}));