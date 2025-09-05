import React, { useState, useCallback } from 'react';
import { useAppBuilder } from './AppBuilderContext';
import { allComponents } from './componentLibrary';
import { ComponentProperty } from './types';

interface PropertyEditorProps {
  property: ComponentProperty;
  value: any;
  onChange: (value: any) => void;
}

const PropertyEditor: React.FC<PropertyEditorProps> = ({ property, value, onChange }) => {
  const handleChange = useCallback((newValue: any) => {
    onChange(newValue);
  }, [onChange]);

  switch (property.type) {
    case 'text':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder={property.defaultValue}
          />
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'number':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <input
            type="number"
            value={value || ''}
            onChange={(e) => handleChange(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder={property.defaultValue?.toString()}
          />
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'boolean':
      return (
        <div className="space-y-1">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleChange(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              {property.label}
              {property.required && <span className="text-red-500 ml-1">*</span>}
            </span>
          </label>
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'select':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <select
            value={value || property.defaultValue}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            {property.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'color':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <div className="flex space-x-2">
            <input
              type="color"
              value={value || property.defaultValue}
              onChange={(e) => handleChange(e.target.value)}
              className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={value || property.defaultValue}
              onChange={(e) => handleChange(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="#000000"
            />
          </div>
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'image':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <input
            type="url"
            value={value || ''}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder="https://example.com/image.jpg"
          />
          {value && (
            <div className="mt-2">
              <img
                src={value}
                alt="Preview"
                className="w-full h-24 object-cover rounded border"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    case 'array':
      return (
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            {property.label}
            {property.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <textarea
            value={Array.isArray(value) ? value.join('\n') : ''}
            onChange={(e) => handleChange(e.target.value.split('\n').filter(Boolean))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            rows={4}
            placeholder="Enter each item on a new line"
          />
          {property.description && (
            <p className="text-xs text-gray-500">{property.description}</p>
          )}
        </div>
      );

    default:
      return (
        <div className="text-sm text-gray-500">
          Unsupported property type: {property.type}
        </div>
      );
  }
};

export const PropertiesPanel: React.FC = () => {
  const { state, getSelectedComponent, updateComponent, deleteComponent } = useAppBuilder();
  const selectedComponent = getSelectedComponent();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['properties', 'styling']));

  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  }, []);

  const handlePropertyChange = useCallback((propertyName: string, value: any) => {
    if (selectedComponent) {
      console.log('Updating property:', propertyName, 'with value:', value, 'for component:', selectedComponent.id);
      updateComponent(selectedComponent.id, { [propertyName]: value });
    }
  }, [selectedComponent, updateComponent]);

  const handleDeleteComponent = useCallback(() => {
    if (selectedComponent && window.confirm('Are you sure you want to delete this component?')) {
      deleteComponent(selectedComponent.id);
    }
  }, [selectedComponent, deleteComponent]);

  if (!selectedComponent) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-4">
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No component selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Select a component on the canvas to edit its properties
          </p>
        </div>
      </div>
    );
  }

  const componentConfig = allComponents.find(c => c.type === selectedComponent.type);

  return (
    <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Properties</h2>
            <p className="text-sm text-gray-600">{selectedComponent.type}</p>
          </div>
          <button
            onClick={handleDeleteComponent}
            className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200"
            title="Delete component"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Component Properties */}
        <div>
          <button
            onClick={() => toggleSection('properties')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900">Component Properties</h3>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                expandedSections.has('properties') ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {expandedSections.has('properties') && componentConfig && (
            <div className="mt-3 space-y-4">
              {componentConfig.properties.map((property) => (
                <PropertyEditor
                  key={property.name}
                  property={property}
                  value={selectedComponent.props[property.name]}
                  onChange={(value) => handlePropertyChange(property.name, value)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Styling Properties */}
        <div>
          <button
            onClick={() => toggleSection('styling')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900">Styling & Appearance</h3>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                expandedSections.has('styling') ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {expandedSections.has('styling') && (
            <div className="mt-3 space-y-4">
              {/* Background */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Background Color</label>
                <div className="flex space-x-2">
                  <input
                    type="color"
                    value={selectedComponent.props.backgroundColor || '#ffffff'}
                    onChange={(e) => handlePropertyChange('backgroundColor', e.target.value)}
                    className="w-12 h-8 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={selectedComponent.props.backgroundColor || '#ffffff'}
                    onChange={(e) => handlePropertyChange('backgroundColor', e.target.value)}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                    placeholder="#ffffff"
                  />
                </div>
              </div>
              
              {/* Border */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Border</label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedComponent.props.borderWidth || '0'}
                    onChange={(e) => handlePropertyChange('borderWidth', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="0">None</option>
                    <option value="1">1px</option>
                    <option value="2">2px</option>
                    <option value="4">4px</option>
                    <option value="8">8px</option>
                  </select>
                  <input
                    type="color"
                    value={selectedComponent.props.borderColor || '#e5e7eb'}
                    onChange={(e) => handlePropertyChange('borderColor', e.target.value)}
                    className="w-full h-8 rounded border border-gray-300 cursor-pointer"
                  />
                </div>
              </div>
              
              {/* Shadow */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Shadow</label>
                <select
                  value={selectedComponent.props.boxShadow || 'none'}
                  onChange={(e) => handlePropertyChange('boxShadow', e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  <option value="none">None</option>
                  <option value="0 1px 2px 0 rgba(0, 0, 0, 0.05)">Small</option>
                  <option value="0 1px 3px 0 rgba(0, 0, 0, 0.1)">Medium</option>
                  <option value="0 4px 6px -1px rgba(0, 0, 0, 0.1)">Large</option>
                  <option value="0 10px 15px -3px rgba(0, 0, 0, 0.1)">Extra Large</option>
                </select>
              </div>
              
              {/* Opacity */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Opacity</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedComponent.props.opacity || 100}
                  onChange={(e) => handlePropertyChange('opacity', parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="text-xs text-gray-500 text-center">{selectedComponent.props.opacity || 100}%</div>
              </div>
              
              {/* Z-Index */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Layer (Z-Index)</label>
                <input
                  type="number"
                  value={selectedComponent.props.zIndex || 0}
                  onChange={(e) => handlePropertyChange('zIndex', parseInt(e.target.value))}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  min="-10"
                  max="100"
                />
              </div>
            </div>
          )}
        </div>
        <div>
          <button
            onClick={() => toggleSection('layout')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900">Layout & Position</h3>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                expandedSections.has('layout') ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {expandedSections.has('layout') && (
            <div className="mt-3 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">X Position</label>
                  <input
                    type="number"
                    value={selectedComponent.position.x}
                    onChange={(e) => {
                      const newPosition = { ...selectedComponent.position, x: Number(e.target.value) };
                      updateComponent(selectedComponent.id, { position: newPosition });
                    }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Y Position</label>
                  <input
                    type="number"
                    value={selectedComponent.position.y}
                    onChange={(e) => {
                      const newPosition = { ...selectedComponent.position, y: Number(e.target.value) };
                      updateComponent(selectedComponent.id, { position: newPosition });
                    }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Width</label>
                  <input
                    type="number"
                    value={selectedComponent.size.width}
                    onChange={(e) => {
                      const newSize = { ...selectedComponent.size, width: Number(e.target.value) };
                      updateComponent(selectedComponent.id, { size: newSize });
                    }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Height</label>
                  <input
                    type="number"
                    value={selectedComponent.size.height}
                    onChange={(e) => {
                      const newSize = { ...selectedComponent.size, height: Number(e.target.value) };
                      updateComponent(selectedComponent.id, { size: newSize });
                    }}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Component Info */}
        <div>
          <button
            onClick={() => toggleSection('info')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900">Component Info</h3>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                expandedSections.has('info') ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {expandedSections.has('info') && (
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">ID:</span>
                <span className="font-mono text-xs">{selectedComponent.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span>{selectedComponent.type}</span>
              </div>
              {componentConfig && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  <span className="capitalize">{componentConfig.category}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};