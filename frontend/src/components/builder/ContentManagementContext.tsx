import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { enhancedAIAgentService } from '../../services/enhancedAIAgentService';
import toast from 'react-hot-toast';

interface ContentElement {
  id: string;
  type: 'text' | 'heading' | 'label' | 'button' | 'link' | 'image' | 'icon';
  content: string;
  properties: Record<string, any>;
  position: { x: number; y: number };
  size: { width: number; height: number };
  parentId?: string;
  metadata?: Record<string, any>;
}

interface ContentVersion {
  id: string;
  timestamp: Date;
  elements: Record<string, ContentElement>;
  description: string;
  author: string;
}

interface ContentManagementState {
  elements: Record<string, ContentElement>;
  editingElement: string | null;
  selectedElements: string[];
  clipboard: ContentElement[];
  versions: ContentVersion[];
  currentVersion: string | null;
  isAutoSaving: boolean;
  lastSaved: Date | null;
}

interface ContentManagementActions {
  // Element management
  addElement: (element: ContentElement) => void;
  updateElement: (elementId: string, updates: Partial<ContentElement>) => void;
  removeElement: (elementId: string) => void;
  duplicateElement: (elementId: string) => void;
  
  // Editing
  startEdit: (elementId: string) => void;
  saveEdit: (elementId: string, content: string, properties: Record<string, any>) => void;
  cancelEdit: () => void;
  
  // Selection
  selectElement: (elementId: string, multiSelect?: boolean) => void;
  selectAll: () => void;
  clearSelection: () => void;
  
  // Clipboard
  copyElements: (elementIds: string[]) => void;
  pasteElements: (position?: { x: number; y: number }) => void;
  cutElements: (elementIds: string[]) => void;
  
  // Bulk operations
  bulkUpdate: (elementIds: string[], updates: Partial<ContentElement>) => void;
  bulkDelete: (elementIds: string[]) => void;
  
  // AI-powered operations
  aiEnhanceContent: (elementId: string) => Promise<void>;
  aiGenerateContent: (type: string, prompt: string, position: { x: number; y: number }) => Promise<void>;
  aiOptimizeAll: () => Promise<void>;
  aiTranslate: (elementIds: string[], targetLanguage: string) => Promise<void>;
  
  // Version control
  saveVersion: (description: string) => void;
  loadVersion: (versionId: string) => void;
  revertToVersion: (versionId: string) => void;
  
  // Import/Export
  exportContent: (format: 'json' | 'html' | 'markdown') => string;
  importContent: (data: string, format: 'json' | 'html') => void;
  
  // Auto-save
  enableAutoSave: (interval?: number) => void;
  disableAutoSave: () => void;
  manualSave: () => Promise<void>;
  
  // Search and replace
  searchContent: (query: string) => ContentElement[];
  replaceContent: (searchTerm: string, replaceWith: string, elementIds?: string[]) => number;
}

interface ContentManagementContextType extends ContentManagementState, ContentManagementActions {}

const ContentManagementContext = createContext<ContentManagementContextType | null>(null);

interface ContentManagementProviderProps {
  children: ReactNode;
  initialElements?: Record<string, ContentElement>;
  appId?: string;
  autoSaveInterval?: number;
}

export const ContentManagementProvider: React.FC<ContentManagementProviderProps> = ({
  children,
  initialElements = {},
  appId,
  autoSaveInterval = 30000 // 30 seconds
}) => {
  const [state, setState] = useState<ContentManagementState>({
    elements: initialElements,
    editingElement: null,
    selectedElements: [],
    clipboard: [],
    versions: [],
    currentVersion: null,
    isAutoSaving: false,
    lastSaved: null
  });

  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

  // Generate unique ID
  const generateId = () => `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Element management
  const addElement = (element: ContentElement) => {
    setState(prev => ({
      ...prev,
      elements: {
        ...prev.elements,
        [element.id]: element
      }
    }));
  };

  const updateElement = (elementId: string, updates: Partial<ContentElement>) => {
    setState(prev => ({
      ...prev,
      elements: {
        ...prev.elements,
        [elementId]: {
          ...prev.elements[elementId],
          ...updates
        }
      }
    }));
  };

  const removeElement = (elementId: string) => {
    setState(prev => {
      const { [elementId]: removed, ...remainingElements } = prev.elements;
      return {
        ...prev,
        elements: remainingElements,
        selectedElements: prev.selectedElements.filter(id => id !== elementId),
        editingElement: prev.editingElement === elementId ? null : prev.editingElement
      };
    });
  };

  const duplicateElement = (elementId: string) => {
    const element = state.elements[elementId];
    if (!element) return;

    const newElement: ContentElement = {
      ...element,
      id: generateId(),
      position: {
        x: element.position.x + 20,
        y: element.position.y + 20
      }
    };

    addElement(newElement);
  };

  // Editing
  const startEdit = (elementId: string) => {
    setState(prev => ({
      ...prev,
      editingElement: elementId
    }));
  };

  const saveEdit = async (elementId: string, content: string, properties: Record<string, any>) => {
    updateElement(elementId, { content, properties });
    setState(prev => ({ ...prev, editingElement: null }));
    
    // Trigger auto-save after edit
    setTimeout(() => manualSave(), 1000);
  };

  const cancelEdit = () => {
    setState(prev => ({ ...prev, editingElement: null }));
  };

  // Selection
  const selectElement = (elementId: string, multiSelect = false) => {
    setState(prev => ({
      ...prev,
      selectedElements: multiSelect 
        ? prev.selectedElements.includes(elementId)
          ? prev.selectedElements.filter(id => id !== elementId)
          : [...prev.selectedElements, elementId]
        : [elementId]
    }));
  };

  const selectAll = () => {
    setState(prev => ({
      ...prev,
      selectedElements: Object.keys(prev.elements)
    }));
  };

  const clearSelection = () => {
    setState(prev => ({
      ...prev,
      selectedElements: []
    }));
  };

  // Clipboard operations
  const copyElements = (elementIds: string[]) => {
    const elementsToCopy = elementIds.map(id => state.elements[id]).filter(Boolean);
    setState(prev => ({
      ...prev,
      clipboard: elementsToCopy
    }));
    toast.success(`Copied ${elementsToCopy.length} element(s)`);
  };

  const pasteElements = (position = { x: 100, y: 100 }) => {
    const newElements: Record<string, ContentElement> = {};
    const newIds: string[] = [];

    state.clipboard.forEach((element, index) => {
      const newId = generateId();
      const newElement: ContentElement = {
        ...element,
        id: newId,
        position: {
          x: position.x + (index * 20),
          y: position.y + (index * 20)
        }
      };
      newElements[newId] = newElement;
      newIds.push(newId);
    });

    setState(prev => ({
      ...prev,
      elements: { ...prev.elements, ...newElements },
      selectedElements: newIds
    }));

    toast.success(`Pasted ${newIds.length} element(s)`);
  };

  const cutElements = (elementIds: string[]) => {
    copyElements(elementIds);
    bulkDelete(elementIds);
  };

  // Bulk operations
  const bulkUpdate = (elementIds: string[], updates: Partial<ContentElement>) => {
    setState(prev => {
      const updatedElements = { ...prev.elements };
      elementIds.forEach(id => {
        if (updatedElements[id]) {
          updatedElements[id] = { ...updatedElements[id], ...updates };
        }
      });
      return { ...prev, elements: updatedElements };
    });
  };

  const bulkDelete = (elementIds: string[]) => {
    setState(prev => {
      const remainingElements = { ...prev.elements };
      elementIds.forEach(id => delete remainingElements[id]);
      return {
        ...prev,
        elements: remainingElements,
        selectedElements: prev.selectedElements.filter(id => !elementIds.includes(id))
      };
    });
  };

  // AI-powered operations
  const aiEnhanceContent = async (elementId: string) => {
    const element = state.elements[elementId];
    if (!element) return;

    try {
      const response = await enhancedAIAgentService.editContent({
        target_element: {
          id: elementId,
          type: element.type,
          properties: element.properties
        },
        new_content: element.content,
        context: { action: 'enhance', app_id: appId }
      });

      if (response.result && response.result.changes) {
        updateElement(elementId, {
          content: response.result.changes.content || element.content,
          properties: { ...element.properties, ...response.result.changes.properties }
        });
        toast.success('Content enhanced with AI!');
      }
    } catch (error) {
      toast.error('Failed to enhance content');
    }
  };

  const aiGenerateContent = async (type: string, prompt: string, position: { x: number; y: number }) => {
    try {
      const response = await enhancedAIAgentService.generateComponent({
        component_type: type,
        requirements: { prompt, generate_content: true },
        context: { action: 'generate_content', app_id: appId }
      });

      if (response.result && response.result.component) {
        const newElement: ContentElement = {
          id: generateId(),
          type: type as any,
          content: response.result.component.content || prompt,
          properties: response.result.component.properties || {},
          position,
          size: { width: 200, height: 50 }
        };

        addElement(newElement);
        toast.success('Content generated with AI!');
      }
    } catch (error) {
      toast.error('Failed to generate content');
    }
  };

  const aiOptimizeAll = async () => {
    try {
      setState(prev => ({ ...prev, isAutoSaving: true }));
      
      const response = await enhancedAIAgentService.autoOptimize({
        elements: state.elements,
        app_id: appId
      });

      if (response.result && response.result.optimized_app) {
        setState(prev => ({
          ...prev,
          elements: response.result.optimized_app.elements || prev.elements,
          isAutoSaving: false
        }));
        toast.success('All content optimized with AI!');
      }
    } catch (error) {
      setState(prev => ({ ...prev, isAutoSaving: false }));
      toast.error('Failed to optimize content');
    }
  };

  const aiTranslate = async (elementIds: string[], targetLanguage: string) => {
    try {
      const elementsToTranslate = elementIds.map(id => state.elements[id]).filter(Boolean);
      
      const response = await enhancedAIAgentService.processCommand({
        command: `Translate the following content to ${targetLanguage}: ${elementsToTranslate.map(e => e.content).join(', ')}`,
        context: { action: 'translate', app_id: appId, target_language: targetLanguage }
      });

      if (response.result && response.result.translations) {
        elementIds.forEach((id, index) => {
          if (response.result.translations[index]) {
            updateElement(id, { content: response.result.translations[index] });
          }
        });
        toast.success(`Translated ${elementIds.length} element(s) to ${targetLanguage}`);
      }
    } catch (error) {
      toast.error('Failed to translate content');
    }
  };

  // Version control
  const saveVersion = (description: string) => {
    const version: ContentVersion = {
      id: generateId(),
      timestamp: new Date(),
      elements: { ...state.elements },
      description,
      author: 'Current User' // TODO: Get from auth context
    };

    setState(prev => ({
      ...prev,
      versions: [...prev.versions, version],
      currentVersion: version.id
    }));

    toast.success('Version saved!');
  };

  const loadVersion = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (!version) return;

    setState(prev => ({
      ...prev,
      elements: { ...version.elements },
      currentVersion: versionId,
      selectedElements: [],
      editingElement: null
    }));

    toast.success('Version loaded!');
  };

  const revertToVersion = (versionId: string) => {
    loadVersion(versionId);
  };

  // Import/Export
  const exportContent = (format: 'json' | 'html' | 'markdown'): string => {
    switch (format) {
      case 'json':
        return JSON.stringify(state.elements, null, 2);
      case 'html':
        return Object.values(state.elements)
          .map(element => `<${element.type}>${element.content}</${element.type}>`)
          .join('\n');
      case 'markdown':
        return Object.values(state.elements)
          .map(element => {
            if (element.type.startsWith('h')) return `# ${element.content}`;
            return element.content;
          })
          .join('\n\n');
      default:
        return '';
    }
  };

  const importContent = (data: string, format: 'json' | 'html') => {
    try {
      if (format === 'json') {
        const importedElements = JSON.parse(data);
        setState(prev => ({
          ...prev,
          elements: { ...prev.elements, ...importedElements }
        }));
        toast.success('Content imported successfully!');
      }
    } catch (error) {
      toast.error('Failed to import content');
    }
  };

  // Auto-save
  const enableAutoSave = (interval = autoSaveInterval) => {
    disableAutoSave(); // Clear existing timer
    
    const timer = setInterval(() => {
      manualSave();
    }, interval);
    
    setAutoSaveTimer(timer);
  };

  const disableAutoSave = () => {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer);
      setAutoSaveTimer(null);
    }
  };

  const manualSave = async () => {
    if (!appId) return;

    try {
      setState(prev => ({ ...prev, isAutoSaving: true }));
      
      // TODO: Implement actual save to backend
      // await apiClient.post(`/api/v1/apps/${appId}/content`, { elements: state.elements });
      
      setState(prev => ({
        ...prev,
        isAutoSaving: false,
        lastSaved: new Date()
      }));
    } catch (error) {
      setState(prev => ({ ...prev, isAutoSaving: false }));
      console.error('Auto-save failed:', error);
    }
  };

  // Search and replace
  const searchContent = (query: string): ContentElement[] => {
    const lowerQuery = query.toLowerCase();
    return Object.values(state.elements).filter(element =>
      element.content.toLowerCase().includes(lowerQuery)
    );
  };

  const replaceContent = (searchTerm: string, replaceWith: string, elementIds?: string[]): number => {
    const targetIds = elementIds || Object.keys(state.elements);
    let replacedCount = 0;

    const updatedElements = { ...state.elements };
    targetIds.forEach(id => {
      const element = updatedElements[id];
      if (element && element.content.includes(searchTerm)) {
        updatedElements[id] = {
          ...element,
          content: element.content.replace(new RegExp(searchTerm, 'g'), replaceWith)
        };
        replacedCount++;
      }
    });

    setState(prev => ({ ...prev, elements: updatedElements }));
    return replacedCount;
  };

  // Auto-save setup
  useEffect(() => {
    if (appId) {
      enableAutoSave();
    }
    return () => disableAutoSave();
  }, [appId]);

  const contextValue: ContentManagementContextType = {
    // State
    ...state,
    
    // Actions
    addElement,
    updateElement,
    removeElement,
    duplicateElement,
    startEdit,
    saveEdit,
    cancelEdit,
    selectElement,
    selectAll,
    clearSelection,
    copyElements,
    pasteElements,
    cutElements,
    bulkUpdate,
    bulkDelete,
    aiEnhanceContent,
    aiGenerateContent,
    aiOptimizeAll,
    aiTranslate,
    saveVersion,
    loadVersion,
    revertToVersion,
    exportContent,
    importContent,
    enableAutoSave,
    disableAutoSave,
    manualSave,
    searchContent,
    replaceContent
  };

  return (
    <ContentManagementContext.Provider value={contextValue}>
      {children}
    </ContentManagementContext.Provider>
  );
};

export const useContentManagement = () => {
  const context = useContext(ContentManagementContext);
  if (!context) {
    throw new Error('useContentManagement must be used within a ContentManagementProvider');
  }
  return context;
};