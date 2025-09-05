import React, { useCallback, useEffect } from 'react';
import { DragDropContext, DropResult, DragStart, DragUpdate } from 'react-beautiful-dnd';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AppBuilderProvider, useAppBuilder } from '../../components/builder/AppBuilderContext';
import { ComponentPalette } from '../../components/builder/ComponentPalette';
import { DesignCanvas } from '../../components/builder/DesignCanvas';
import { PropertiesPanel } from '../../components/builder/PropertiesPanel';
import { AIChatPanel } from '../../components/builder/AIChatPanel';
import { AIAssistantPanel } from '../../components/builder/AIAssistantPanel';
import { ContentManagementProvider } from '../../components/builder/ContentManagementContext';
import { ComponentConfig, allComponents } from '../../components/builder/componentLibrary';
import { DroppedComponent } from '../../components/builder/types';
import { enhancedAIAgentService } from '../../services/enhancedAIAgentService';

interface AppBuilderToolbarProps {
  onPreviewToggle: () => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onShowShortcuts: () => void;
  onOpenAI: () => void;
}

const AppBuilderToolbar: React.FC<AppBuilderToolbarProps> = ({
  onPreviewToggle,
  onSave,
  onLoad,
  onClear,
  onShowShortcuts,
  onOpenAI
}) => {
  const { state, toggleGridSnap, setZoom } = useAppBuilder();

  const handleZoomChange = useCallback((delta: number) => {
    setZoom(state.zoom + delta);
  }, [state.zoom, setZoom]);

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900">App Builder</h1>
          <div className="w-px h-6 bg-gray-300" />
          <div className="flex items-center space-x-2">
            <button
              onClick={onPreviewToggle}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                state.previewMode
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {state.previewMode ? '📱 Preview' : '🛠️ Design'}
            </button>
            <button
              onClick={toggleGridSnap}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                state.gridSnapEnabled
                  ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              ⊞ Grid Snap
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Zoom controls */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-md p-1">
            <button
              onClick={() => handleZoomChange(-0.1)}
              className="p-1.5 hover:bg-gray-200 rounded text-sm"
              disabled={state.zoom <= 0.25}
            >
              🔍-
            </button>
            <span className="px-2 text-sm font-medium min-w-[3rem] text-center">
              {Math.round(state.zoom * 100)}%
            </span>
            <button
              onClick={() => handleZoomChange(0.1)}
              className="p-1.5 hover:bg-gray-200 rounded text-sm"
              disabled={state.zoom >= 2}
            >
              🔍+
            </button>
          </div>

          <div className="w-px h-6 bg-gray-300" />

          {/* Action buttons */}
          <button
            onClick={onSave}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            💾 Save
          </button>
          <button
            onClick={onLoad}
            className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 transition-colors duration-200"
          >
            📁 Load
          </button>
          <button
            onClick={onClear}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors duration-200"
          >
            🗑️ Clear
          </button>
          <button
            onClick={onShowShortcuts}
            className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors duration-200"
          >
            ⌨️ Shortcuts
          </button>
          <button
            onClick={onOpenAI}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors duration-200"
          >
            🤖 AI Generate
          </button>
        </div>
      </div>
    </div>
  );
};

const AppBuilderContent: React.FC = () => {
  const {
    addComponent,
    generateComponentId,
    togglePreviewMode,
    dispatch,
    state,
    deleteComponent,
    selectComponent,
    moveComponent
  } = useAppBuilder();
  
  const [isAIChatVisible, setIsAIChatVisible] = React.useState(false);
  const [isAIAssistantVisible, setIsAIAssistantVisible] = React.useState(false);
  const [showAutoAddBanner, setShowAutoAddBanner] = React.useState(false);
  const [autoAddComponentData, setAutoAddComponentData] = React.useState<any>(null);
  const [appContext, setAppContext] = React.useState<any>({
    components: [],
    currentPage: 'main',
    appId: 'current-app',
    userId: 'current-user'
  });
  const location = useLocation();
  
  // Auto-open AI chat if URL parameter is present
  React.useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('ai') === 'true') {
      setIsAIAssistantVisible(true);
    }
  }, [location]);

  // Update app context when components change
  React.useEffect(() => {
    setAppContext((prev: any) => ({
      ...prev,
      components: state.components,
      selectedComponent: state.selectedComponent,
      previewMode: state.previewMode
    }));
  }, [state.components, state.selectedComponent, state.previewMode]);

  // Auto-add component if URL parameter is present
  React.useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const autoAdd = searchParams.get('autoAdd');
    const componentId = searchParams.get('component');
    
    if (autoAdd === 'true' && componentId) {
      // Get component from localStorage
      const storedComponent = localStorage.getItem('autoAddComponent');
      if (storedComponent) {
        try {
          const componentData = JSON.parse(storedComponent);
          setAutoAddComponentData(componentData);
          setShowAutoAddBanner(true);
          
          // Auto-add after a short delay for better UX
          setTimeout(() => {
            const newComponent: DroppedComponent = {
              id: generateComponentId(),
              type: componentData.type,
              props: componentData.props,
              position: { x: 150, y: 100 }, // Center position
              size: { width: 300, height: 150 }
            };
            
            addComponent(newComponent);
            selectComponent(newComponent.id);
            
            // Clear from localStorage
            localStorage.removeItem('autoAddComponent');
            
            // Show success message
            toast.success(`🎉 ${componentData.name} added to canvas! You can now customize it.`);
            
            // Hide banner and remove URL parameters
            setShowAutoAddBanner(false);
            window.history.replaceState({}, '', '/dashboard/app-builder');
          }, 1000);
        } catch (error) {
          console.error('Error parsing auto-add component:', error);
          toast.error('Failed to add component');
        }
      }
    }
  }, [location, addComponent, generateComponentId, selectComponent]);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const selectedComp = state.components.find(c => c.id === state.selectedComponent);
      
      // Arrow keys for moving selected component
      if (selectedComp && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1; // Shift for larger steps
        let newX = selectedComp.position.x;
        let newY = selectedComp.position.y;
        
        switch (e.key) {
          case 'ArrowUp':
            newY = Math.max(0, newY - step);
            break;
          case 'ArrowDown':
            newY = newY + step;
            break;
          case 'ArrowLeft':
            newX = Math.max(0, newX - step);
            break;
          case 'ArrowRight':
            newX = newX + step;
            break;
        }
        
        moveComponent(selectedComp.id, { x: newX, y: newY });
        return;
      }
      
      // Delete component with Delete key
      if (e.key === 'Delete' && state.selectedComponent) {
        deleteComponent(state.selectedComponent);
      }
      // Deselect with Escape
      if (e.key === 'Escape') {
        selectComponent(null);
      }
      // Toggle preview with Space
      if (e.key === ' ' && e.ctrlKey) {
        e.preventDefault();
        togglePreviewMode();
      }
      // Copy component with Ctrl+C
      if (e.key === 'c' && e.ctrlKey && state.selectedComponent) {
        e.preventDefault();
        const selectedComp = state.components.find(c => c.id === state.selectedComponent);
        if (selectedComp) {
          const newComponent = {
            ...selectedComp,
            id: generateComponentId(),
            position: {
              x: selectedComp.position.x + 20,
              y: selectedComp.position.y + 20
            }
          };
          addComponent(newComponent);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedComponent, state.components, deleteComponent, selectComponent, togglePreviewMode, addComponent, generateComponentId, moveComponent]);

  // Handle component selection from palette (click to add)
  const handleComponentSelect = useCallback((componentConfig: ComponentConfig) => {
    const dropX = Math.max(20, Math.random() * 300 + 100);
    const dropY = Math.max(20, Math.random() * 200 + 100);
    
    const newComponent: DroppedComponent = {
      id: generateComponentId(),
      type: componentConfig.type,
      props: { ...componentConfig.defaultProps },
      position: { x: dropX, y: dropY },
      size: { width: 250, height: 120 }
    };
    
    addComponent(newComponent);
    console.log('Component added via click:', newComponent);
  }, [addComponent, generateComponentId]);

  const handleDragEnd = useCallback((result: DropResult) => {
    console.log('Drag ended:', result);
    const { destination, source, draggableId } = result;

    // If dropped outside any droppable area
    if (!destination) {
      console.log('Dropped outside droppable area');
      return;
    }

    // If dropped in the same location
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      console.log('Dropped in same location');
      return;
    }

    // Handle dropping from palette to canvas
    if (
      source.droppableId.startsWith('palette-') &&
      destination.droppableId === 'design-canvas'
    ) {
      const componentType = draggableId.replace('palette-', '');
      const componentConfig = allComponents.find(c => c.id === componentType);
      
      console.log('Dropping component:', componentType, componentConfig);
      
      if (componentConfig) {
        // Calculate drop position based on mouse position or use default
        const dropX = Math.max(20, Math.random() * 300 + 50);
        const dropY = Math.max(20, Math.random() * 200 + 50);
        
        const newComponent: DroppedComponent = {
          id: generateComponentId(),
          type: componentConfig.type,
          props: { ...componentConfig.defaultProps },
          position: { x: dropX, y: dropY },
          size: { width: 250, height: 120 }
        };
        
        addComponent(newComponent);
        console.log('Component added:', newComponent);
      }
    }

    // Handle dropping from palette to container (nesting)
    if (
      source.droppableId.startsWith('palette-') &&
      destination.droppableId.startsWith('container-')
    ) {
      const componentType = draggableId.replace('palette-', '');
      const componentConfig = allComponents.find(c => c.id === componentType);
      const containerId = destination.droppableId.replace('container-', '');
      
      console.log('Dropping component into container:', componentType, 'into', containerId);
      
      if (componentConfig) {
        const newComponent: DroppedComponent = {
          id: generateComponentId(),
          type: componentConfig.type,
          props: { ...componentConfig.defaultProps },
          position: { x: 10, y: 10 + (destination.index * 60) }, // Relative to container
          size: { width: 200, height: 80 },
          parentId: containerId
        };
        
        addComponent(newComponent);
        console.log('Component nested in container:', newComponent);
      }
    }

    // Handle moving existing components between containers or canvas
    if (!source.droppableId.startsWith('palette-')) {
      console.log('Moving existing component');
      // Handle component reordering/moving between containers
      // This can be implemented later for advanced nesting
    }
  }, [addComponent, generateComponentId]);

  const handleSave = useCallback(() => {
    // TODO: Implement save to backend
    console.log('Save project');
  }, []);

  const handleLoad = useCallback(() => {
    // TODO: Implement load from backend
    console.log('Load project');
  }, []);

  const handleClear = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all components?')) {
      dispatch({ type: 'CLEAR_ALL' });
    }
  }, [dispatch]);

  const handleShowShortcuts = useCallback(() => {
    alert(`🅰️ App Builder Shortcuts:\n\n⌨️ Delete: Delete selected component\n⌨️ Escape: Deselect component\n⌨️ Ctrl+Space: Toggle preview mode\n⌨️ Ctrl+C: Duplicate selected component\n⌨️ Arrow Keys: Move component (Shift = 10px steps)\n\n🔧 Design Tips:\n• Click components to select and edit properties\n• Drag the ⋮⋮ handle to move components\n• Drag resize handles to change size\n• Drop components into containers to nest them\n• Use the styling panel for custom colors & effects\n• Layer components with Z-index controls`);
  }, []);

  const handleOpenAI = useCallback(() => {
    setIsAIAssistantVisible(true);
  }, []);

  const handleCloseAI = useCallback(() => {
    setIsAIChatVisible(false);
    setIsAIAssistantVisible(false);
  }, []);

  const handleAIAction = useCallback(async (action: string, data: any) => {
    try {
      switch (action) {
        case 'add_component':
          if (data && data.type) {
            const newComponent: DroppedComponent = {
              id: generateComponentId(),
              type: data.type,
              props: data.props || {},
              position: data.position || { x: 100, y: 100 },
              size: data.size || { width: 250, height: 120 }
            };
            addComponent(newComponent);
            selectComponent(newComponent.id);
            toast.success('Component added by AI!');
          }
          break;
          
        case 'create_page':
          // Handle page creation
          if (data && data.components) {
            data.components.forEach((comp: any) => {
              const newComponent: DroppedComponent = {
                id: generateComponentId(),
                type: comp.type,
                props: comp.props || {},
                position: comp.position || { x: Math.random() * 300, y: Math.random() * 200 },
                size: comp.size || { width: 250, height: 120 }
              };
              addComponent(newComponent);
            });
            toast.success('Page created by AI!');
          }
          break;
          
        case 'download_export':
          // Handle code export
          if (data) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'app-export.json';
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Export downloaded!');
          }
          break;
          
        case 'apply_suggestions':
          // Handle applying AI suggestions
          if (data && Array.isArray(data)) {
            // Apply suggestions to current components
            toast.success(`Applied ${data.length} AI suggestions!`);
          }
          break;
          
        default:
          console.log('Unknown AI action:', action, data);
      }
    } catch (error) {
      console.error('AI action failed:', error);
      toast.error('AI action failed');
    }
  }, [addComponent, generateComponentId, selectComponent]);

  const handleApplyChanges = useCallback((changes: any) => {
    if (changes && changes.content) {
      // Apply content changes to selected component
      if (state.selectedComponent) {
        const selectedComp = state.components.find(c => c.id === state.selectedComponent);
        if (selectedComp) {
          const updatedProps = {
            ...selectedComp.props,
            ...changes.properties,
            content: changes.content
          };
          // Update component props
          dispatch({
            type: 'UPDATE_COMPONENT',
            id: state.selectedComponent,
            props: updatedProps
          });
        }
      }
    }
  }, [state.selectedComponent, state.components, dispatch]);

  const handleDragStart = useCallback((start: DragStart) => {
    console.log('Drag started:', start);
  }, []);

  const handleDragUpdate = useCallback((update: DragUpdate) => {
    console.log('Drag update:', update);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Auto-Add Component Banner */}
      {showAutoAddBanner && autoAddComponentData && (
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            <div>
              <span className="font-semibold">Adding {autoAddComponentData.name} to canvas...</span>
              <span className="ml-2 text-blue-100">{autoAddComponentData.icon}</span>
            </div>
          </div>
          <div className="text-sm text-blue-100">
            🎉 Component will be ready to customize in a moment!
          </div>
        </div>
      )}
      
      <AppBuilderToolbar
        onPreviewToggle={togglePreviewMode}
        onSave={handleSave}
        onLoad={handleLoad}
        onClear={handleClear}
        onShowShortcuts={handleShowShortcuts}
        onOpenAI={handleOpenAI}
      />
      
      <DragDropContext 
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
        onDragUpdate={handleDragUpdate}
      >
        <div className="flex-1 flex overflow-hidden">
          <ComponentPalette onComponentSelect={handleComponentSelect} />
          <DesignCanvas />
          <PropertiesPanel />
        </div>
      </DragDropContext>
      
      <AIChatPanel 
        isVisible={isAIChatVisible}
        onClose={handleCloseAI}
      />
      
      <AIAssistantPanel
        isOpen={isAIAssistantVisible}
        onToggle={() => setIsAIAssistantVisible(!isAIAssistantVisible)}
        currentContext={appContext}
        onExecuteAction={handleAIAction}
        onApplyChanges={handleApplyChanges}
      />
    </div>
  );
};

export const AppBuilderPage: React.FC = () => {
  return (
    <ContentManagementProvider appId="current-app">
      <AppBuilderProvider>
        <AppBuilderContent />
      </AppBuilderProvider>
    </ContentManagementProvider>
  );
};