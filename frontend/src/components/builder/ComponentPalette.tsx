import React from 'react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import { ComponentConfig, componentLibrary } from './componentLibrary';

interface ComponentPaletteProps {
  onComponentSelect?: (component: ComponentConfig) => void;
}

interface CategorySectionProps {
  title: string;
  components: ComponentConfig[];
  onComponentSelect?: (component: ComponentConfig) => void;
}

const CategorySection: React.FC<CategorySectionProps> = ({ title, components, onComponentSelect }) => {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-gray-700 uppercase tracking-wide mb-3">
        {title}
      </h3>
      <Droppable droppableId={`palette-${title}`} isDropDisabled={true}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
            {components.map((component, index) => (
              <Draggable
                key={component.id}
                draggableId={`palette-${component.id}`}
                index={index}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`
                      group flex items-center p-3 border border-gray-200 rounded-lg cursor-move
                      hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200
                      ${snapshot.isDragging ? 'shadow-lg bg-blue-50 border-blue-300' : ''}
                    `}
                    onClick={() => onComponentSelect?.(component)}
                  >
                    <span className="text-2xl mr-3" role="img" aria-label={component.name}>
                      {component.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {component.name}
                      </h4>
                      <p className="text-xs text-gray-500 truncate">
                        {component.type}
                      </p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export const ComponentPalette: React.FC<ComponentPaletteProps> = ({ onComponentSelect }) => {
  const categoryTitles = {
    layout: 'Layout',
    form: 'Form Controls',
    display: 'Display',
    navigation: 'Navigation',
    media: 'Media',
    advanced: 'Advanced'
  };

  return (
    <div className="w-80 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Components</h2>
        <p className="text-sm text-gray-600">
          Drag components to the canvas to build your app
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(componentLibrary).map(([category, components]) => {
          if ((components as ComponentConfig[]).length === 0) return null;
          
          return (
            <CategorySection
              key={category}
              title={categoryTitles[category as keyof typeof categoryTitles]}
              components={components as ComponentConfig[]}
              onComponentSelect={onComponentSelect}
            />
          );
        })}
      </div>

      {/* Search/Filter could be added here */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="relative">
          <input
            type="text"
            placeholder="Search components..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
          <svg
            className="absolute right-3 top-2.5 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};