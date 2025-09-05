import React, { useCallback } from 'react';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import { useAppBuilder } from './AppBuilderContext';
import { componentRenderers } from './renderers/ComponentRenderers';
import { DroppedComponent } from './types';

interface DesignCanvasProps {
  className?: string;
}

interface DroppedComponentItemProps {
  component: DroppedComponent;
  index: number;
}

const DroppedComponentItem: React.FC<DroppedComponentItemProps> = ({ component, index }) => {
  const { state, selectComponent, moveComponent, resizeComponent } = useAppBuilder();
  const isSelected = state.selectedComponent === component.id;
  const [isDragging, setIsDragging] = React.useState(false);
  const [isResizing, setIsResizing] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });

  const handleClick = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (!state.previewMode && !isDragging && !isResizing) {
      selectComponent(component.id);
      console.log('Component selected:', component.id);
    }
  }, [component.id, selectComponent, state.previewMode, isDragging, isResizing]);

  // Handle component dragging to move
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 || state.previewMode) return; // Only left click and not in preview
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    selectComponent(component.id);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = component.position.x;
    const startTop = component.position.y;
    
    setDragStart({ x: startX, y: startY });

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      const newX = Math.max(0, startLeft + deltaX);
      const newY = Math.max(0, startTop + deltaY);
      
      moveComponent(component.id, { x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [component, moveComponent, selectComponent, state.previewMode]);

  // Handle resize
  const handleResizeStart = useCallback((e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = component.size.width;
    const startHeight = component.size.height;
    const startLeft = component.position.x;
    const startTop = component.position.y;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      let newWidth = startWidth;
      let newHeight = startHeight;
      let newX = startLeft;
      let newY = startTop;

      if (direction.includes('right')) {
        newWidth = Math.max(50, startWidth + deltaX);
      }
      if (direction.includes('left')) {
        newWidth = Math.max(50, startWidth - deltaX);
        newX = Math.max(0, startLeft + deltaX);
      }
      if (direction.includes('bottom')) {
        newHeight = Math.max(30, startHeight + deltaY);
      }
      if (direction.includes('top')) {
        newHeight = Math.max(30, startHeight - deltaY);
        newY = Math.max(0, startTop + deltaY);
      }

      resizeComponent(component.id, { width: newWidth, height: newHeight });
      if (newX !== startLeft || newY !== startTop) {
        moveComponent(component.id, { x: newX, y: newY });
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [component, resizeComponent, moveComponent]);

  const ComponentRenderer = componentRenderers[component.type as keyof typeof componentRenderers];

  if (!ComponentRenderer) {
    return (
      <div className="p-4 border border-red-300 bg-red-50 rounded">
        <p className="text-red-600 text-sm">
          Unknown component type: {component.type}
        </p>
      </div>
    );
  }

  return (
    <Draggable 
      draggableId={component.id} 
      index={index} 
      isDragDisabled={true}
    >
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`
            relative transition-all duration-200 
            ${snapshot.isDragging ? 'shadow-xl z-50' : ''}
            ${!state.previewMode ? 'hover:shadow-md hover:ring-1 hover:ring-blue-300' : ''}
            ${isSelected && !state.previewMode ? 'ring-2 ring-blue-500' : ''}
            ${isDragging ? 'cursor-move' : 'cursor-pointer'}
            ${isResizing ? 'cursor-nw-resize' : ''}
          `}
          style={{
            ...provided.draggableProps.style,
            left: component.position.x,
            top: component.position.y,
            width: component.size.width,
            height: component.size.height,
            position: 'absolute',
            minWidth: '50px',
            minHeight: '30px',
            zIndex: component.props.zIndex || 0
          }}
          onClick={handleClick}
          onMouseDown={!isSelected ? undefined : handleMouseDown}
        >
          <ComponentRenderer
            component={component}
            isSelected={isSelected && !state.previewMode}
            onClick={handleClick}
          />
          
          {/* Selection indicators and resize handles */}
          {isSelected && !state.previewMode && (
            <>
              {/* Resize handles */}
              <div 
                className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 border border-white rounded-sm cursor-nw-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'top-left')}
              />
              <div 
                className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 border border-white rounded-sm cursor-ne-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'top-right')}
              />
              <div 
                className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-500 border border-white rounded-sm cursor-sw-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'bottom-left')}
              />
              <div 
                className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 border border-white rounded-sm cursor-se-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'bottom-right')}
              />
              
              {/* Edge resize handles */}
              <div 
                className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-3 h-2 bg-blue-500 border border-white rounded-sm cursor-n-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'top')}
              />
              <div 
                className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-2 bg-blue-500 border border-white rounded-sm cursor-s-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'bottom')}
              />
              <div 
                className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-2 h-3 bg-blue-500 border border-white rounded-sm cursor-w-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'left')}
              />
              <div 
                className="absolute -right-1 top-1/2 transform -translate-y-1/2 w-2 h-3 bg-blue-500 border border-white rounded-sm cursor-e-resize hover:bg-blue-600" 
                onMouseDown={(e) => handleResizeStart(e, 'right')}
              />
              
              {/* Move handle */}
              <div 
                className="absolute top-1 left-1 w-6 h-6 bg-blue-500 text-white rounded cursor-move hover:bg-blue-600 flex items-center justify-center text-xs"
                onMouseDown={handleMouseDown}
                title="Drag to move"
              >
                ⋮⋮
              </div>
              
              {/* Component label */}
              <div className="absolute -top-8 left-0 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                {component.type} ({component.size.width}×{component.size.height})
              </div>
              
              {/* Delete button */}
              <button
                className="absolute -top-8 -right-8 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 flex items-center justify-center"
                onClick={(e) => {
                  e.stopPropagation();
                  // Delete component logic can be added here
                }}
              >
                ×
              </button>
            </>
          )}
        </div>
      )}
    </Draggable>
  );
};

export const DesignCanvas: React.FC<DesignCanvasProps> = ({ className = '' }) => {
  const { state, selectComponent } = useAppBuilder();

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // Only deselect if clicking directly on the canvas, not on a component
    if (e.target === e.currentTarget && !state.previewMode) {
      selectComponent(null);
      console.log('Canvas clicked - deselecting');
    }
  }, [selectComponent, state.previewMode]);

  return (
    <div className={`flex-1 bg-gray-100 relative overflow-auto ${className}`}>
      {/* Canvas toolbar */}
      <div className="absolute top-4 left-4 z-40 flex items-center space-x-2">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            Zoom: {Math.round(state.zoom * 100)}%
          </span>
          <div className="w-px h-4 bg-gray-300" />
          <span className="text-sm text-gray-600">
            Components: {state.components.length}
          </span>
          {state.gridSnapEnabled && (
            <>
              <div className="w-px h-4 bg-gray-300" />
              <span className="text-xs text-green-600">Grid Snap</span>
            </>
          )}
        </div>
      </div>

      {/* Canvas area */}
      <Droppable droppableId="design-canvas">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              w-full h-full relative
              ${snapshot.isDraggingOver ? 'bg-blue-50' : ''}
              transition-colors duration-200
            `}
            onClick={handleCanvasClick}
          >
            {/* Grid background */}
            {state.gridSnapEnabled && !state.previewMode && (
              <div 
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                    linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px'
                }}
              />
            )}

            {/* Canvas content area */}
            <div 
              className="relative min-h-screen p-8"
              style={{
                transform: `scale(${state.zoom})`,
                transformOrigin: 'top left'
              }}
            >
              {state.components.length === 0 ? (
                <div className="flex items-center justify-center h-96 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="text-center">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No components</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Click components in the palette or drag them here to start building
                    </p>
                  </div>
                </div>
              ) : (
                state.components.map((component, index) => (
                  <DroppedComponentItem
                    key={component.id}
                    component={component}
                    index={index}
                  />
                ))
              )}
            </div>
            
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};