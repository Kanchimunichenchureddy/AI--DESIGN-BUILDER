import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { DroppedComponent, AppBuilderState } from './types';

// Action types
type AppBuilderAction =
  | { type: 'ADD_COMPONENT'; component: DroppedComponent }
  | { type: 'UPDATE_COMPONENT'; id: string; props: Record<string, any> }
  | { type: 'DELETE_COMPONENT'; id: string }
  | { type: 'SELECT_COMPONENT'; id: string | null }
  | { type: 'MOVE_COMPONENT'; id: string; position: { x: number; y: number } }
  | { type: 'RESIZE_COMPONENT'; id: string; size: { width: number; height: number } }
  | { type: 'SET_PREVIEW_MODE'; enabled: boolean }
  | { type: 'SET_GRID_SNAP'; enabled: boolean }
  | { type: 'SET_ZOOM'; zoom: number }
  | { type: 'LOAD_PROJECT'; state: AppBuilderState }
  | { type: 'CLEAR_ALL' };

// Initial state
const initialState: AppBuilderState = {
  components: [],
  selectedComponent: null,
  previewMode: false,
  gridSnapEnabled: true,
  zoom: 1
};

// Reducer
function appBuilderReducer(state: AppBuilderState, action: AppBuilderAction): AppBuilderState {
  switch (action.type) {
    case 'ADD_COMPONENT':
      return {
        ...state,
        components: [...state.components, action.component],
        selectedComponent: action.component.id
      };

    case 'UPDATE_COMPONENT':
      return {
        ...state,
        components: state.components.map(comp =>
          comp.id === action.id
            ? { ...comp, props: { ...comp.props, ...action.props } }
            : comp
        )
      };

    case 'DELETE_COMPONENT':
      return {
        ...state,
        components: state.components.filter(comp => comp.id !== action.id),
        selectedComponent: state.selectedComponent === action.id ? null : state.selectedComponent
      };

    case 'SELECT_COMPONENT':
      return {
        ...state,
        selectedComponent: action.id
      };

    case 'MOVE_COMPONENT':
      return {
        ...state,
        components: state.components.map(comp =>
          comp.id === action.id
            ? { ...comp, position: action.position }
            : comp
        )
      };

    case 'RESIZE_COMPONENT':
      return {
        ...state,
        components: state.components.map(comp =>
          comp.id === action.id
            ? { ...comp, size: action.size }
            : comp
        )
      };

    case 'SET_PREVIEW_MODE':
      return {
        ...state,
        previewMode: action.enabled,
        selectedComponent: action.enabled ? null : state.selectedComponent
      };

    case 'SET_GRID_SNAP':
      return {
        ...state,
        gridSnapEnabled: action.enabled
      };

    case 'SET_ZOOM':
      return {
        ...state,
        zoom: Math.max(0.25, Math.min(2, action.zoom)) // Clamp between 25% and 200%
      };

    case 'LOAD_PROJECT':
      return action.state;

    case 'CLEAR_ALL':
      return initialState;

    default:
      return state;
  }
}

// Context
interface AppBuilderContextType {
  state: AppBuilderState;
  dispatch: React.Dispatch<AppBuilderAction>;
  // Helper functions
  addComponent: (component: DroppedComponent) => void;
  updateComponent: (id: string, props: Record<string, any>) => void;
  deleteComponent: (id: string) => void;
  selectComponent: (id: string | null) => void;
  moveComponent: (id: string, position: { x: number; y: number }) => void;
  resizeComponent: (id: string, size: { width: number; height: number }) => void;
  togglePreviewMode: () => void;
  toggleGridSnap: () => void;
  setZoom: (zoom: number) => void;
  getSelectedComponent: () => DroppedComponent | null;
  generateComponentId: () => string;
}

const AppBuilderContext = createContext<AppBuilderContextType | undefined>(undefined);

// Provider component
export const AppBuilderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appBuilderReducer, initialState);

  // Helper functions
  const addComponent = (component: DroppedComponent) => {
    dispatch({ type: 'ADD_COMPONENT', component });
  };

  const updateComponent = (id: string, props: Record<string, any>) => {
    dispatch({ type: 'UPDATE_COMPONENT', id, props });
  };

  const deleteComponent = (id: string) => {
    dispatch({ type: 'DELETE_COMPONENT', id });
  };

  const selectComponent = (id: string | null) => {
    dispatch({ type: 'SELECT_COMPONENT', id });
  };

  const moveComponent = (id: string, position: { x: number; y: number }) => {
    dispatch({ type: 'MOVE_COMPONENT', id, position });
  };

  const resizeComponent = (id: string, size: { width: number; height: number }) => {
    dispatch({ type: 'RESIZE_COMPONENT', id, size });
  };

  const togglePreviewMode = () => {
    dispatch({ type: 'SET_PREVIEW_MODE', enabled: !state.previewMode });
  };

  const toggleGridSnap = () => {
    dispatch({ type: 'SET_GRID_SNAP', enabled: !state.gridSnapEnabled });
  };

  const setZoom = (zoom: number) => {
    dispatch({ type: 'SET_ZOOM', zoom });
  };

  const getSelectedComponent = (): DroppedComponent | null => {
    return state.components.find(comp => comp.id === state.selectedComponent) || null;
  };

  const generateComponentId = (): string => {
    return `component_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const contextValue: AppBuilderContextType = {
    state,
    dispatch,
    addComponent,
    updateComponent,
    deleteComponent,
    selectComponent,
    moveComponent,
    resizeComponent,
    togglePreviewMode,
    toggleGridSnap,
    setZoom,
    getSelectedComponent,
    generateComponentId
  };

  return (
    <AppBuilderContext.Provider value={contextValue}>
      {children}
    </AppBuilderContext.Provider>
  );
};

// Hook to use the context
export const useAppBuilder = (): AppBuilderContextType => {
  const context = useContext(AppBuilderContext);
  if (!context) {
    throw new Error('useAppBuilder must be used within an AppBuilderProvider');
  }
  return context;
};