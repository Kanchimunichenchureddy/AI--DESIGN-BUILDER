// Component types for the app builder
export interface ComponentConfig {
  id: string;
  type: string;
  name: string;
  icon: string;
  category: string;
  properties: ComponentProperty[];
  defaultProps: Record<string, any>;
  children?: ComponentConfig[];
}

export interface ComponentProperty {
  name: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'color' | 'image' | 'array';
  label: string;
  defaultValue: any;
  options?: string[];
  required?: boolean;
  description?: string;
}

export interface DroppedComponent {
  id: string;
  type: string;
  props: Record<string, any>;
  position: { x: number; y: number };
  size: { width: number; height: number };
  children?: DroppedComponent[];
  parentId?: string;
}

export interface AppBuilderState {
  components: DroppedComponent[];
  selectedComponent: string | null;
  previewMode: boolean;
  gridSnapEnabled: boolean;
  zoom: number;
}

export type ComponentCategory = 
  | 'layout'
  | 'form'
  | 'display'
  | 'navigation'
  | 'media'
  | 'advanced';

export interface DragItem {
  type: string;
  componentType: string;
  config: ComponentConfig;
}