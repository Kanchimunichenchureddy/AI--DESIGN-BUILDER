import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { componentLibrary, allComponents, ComponentConfig } from '@/components/builder/componentLibrary';
import { componentRenderers } from '@/components/builder/renderers/ComponentRenderers';
import toast from 'react-hot-toast';

export const ComponentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedComponent, setSelectedComponent] = useState<ComponentConfig | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Get all components from component library
  const allComponentsList = useMemo(() => {
    return Object.values(componentLibrary).flat() as ComponentConfig[];
  }, []);

  const filteredComponents = useMemo(() => {
    return allComponentsList.filter((component) => {
      const matchesSearch = component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           component.type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || component.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [allComponentsList, searchTerm, categoryFilter]);

  const getCategoryColor = (category: string) => {
    const colors = {
      layout: 'bg-purple-100 text-purple-800 border-purple-200',
      form: 'bg-blue-100 text-blue-800 border-blue-200',
      display: 'bg-green-100 text-green-800 border-green-200',
      navigation: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      media: 'bg-pink-100 text-pink-800 border-pink-200',
      advanced: 'bg-orange-100 text-orange-800 border-orange-200',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'layout':
        return '📦';
      case 'form':
        return '📝';
      case 'display':
        return '📄';
      case 'navigation':
        return '🧭';
      case 'media':
        return '🖼️';
      case 'advanced':
        return '⚡';
      default:
        return '🔧';
    }
  };

  const handleUseInBuilder = (component: ComponentConfig) => {
    // Store the selected component for auto-add in the builder
    localStorage.setItem('autoAddComponent', JSON.stringify({
      id: component.id,
      type: component.type,
      name: component.name,
      props: component.defaultProps,
      icon: component.icon
    }));
    
    navigate('/dashboard/app-builder?autoAdd=true&component=' + component.id);
    toast.success(`🚀 Opening App Builder with ${component.name} ready to add!`);
  };

  const handleOpenBuilder = () => {
    navigate('/dashboard/app-builder');
    toast.success('🛠️ Opening App Builder');
  };

  const handlePreviewComponent = (component: ComponentConfig) => {
    setSelectedComponent(component);
    setShowPreview(true);
    toast.success(`👁️ Previewing ${component.name}`);
  };

  const ComponentPreviewModal = () => {
    if (!selectedComponent) return null;

    const ComponentRenderer = componentRenderers[selectedComponent.type as keyof typeof componentRenderers];
    
    const mockComponent = {
      id: 'preview',
      type: selectedComponent.type,
      props: selectedComponent.defaultProps,
      position: { x: 0, y: 0 },
      size: { width: 300, height: 200 }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <span className="text-3xl">{selectedComponent.icon}</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedComponent.name}</h3>
                <p className="text-sm text-gray-600">{selectedComponent.type} Component • {selectedComponent.category}</p>
                <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium border mt-1 ${getCategoryColor(selectedComponent.category)}`}>
                  {getCategoryIcon(selectedComponent.category)} {selectedComponent.category}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowPreview(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
            {/* Live Preview Section */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Live Preview
              </h4>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-dashed border-gray-300 min-h-[200px] flex items-center justify-center relative overflow-hidden">
                {/* Grid Background */}
                <div className="absolute inset-0 opacity-30" style={{
                  backgroundImage: 'linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }} />
                
                {/* Component Preview */}
                <div className="relative bg-white rounded-lg shadow-lg p-4 border border-gray-200 min-w-[250px]">
                  {ComponentRenderer ? (
                    <ComponentRenderer 
                      component={mockComponent} 
                      isSelected={false}
                      onClick={() => {}}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400 p-8">
                      <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm font-medium">Preview not available</span>
                      <span className="text-xs">Component will render in App Builder</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Component Properties */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Properties ({selectedComponent.properties.length})
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                  {selectedComponent.properties.map((prop, index) => (
                    <div key={index} className="mb-3 last:mb-0 p-3 bg-white rounded border border-gray-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-gray-900">{prop.label}</span>
                        <span className={`text-xs px-2 py-1 rounded font-medium ${
                          prop.type === 'text' ? 'bg-blue-100 text-blue-800' :
                          prop.type === 'boolean' ? 'bg-green-100 text-green-800' :
                          prop.type === 'select' ? 'bg-purple-100 text-purple-800' :
                          prop.type === 'color' ? 'bg-pink-100 text-pink-800' :
                          prop.type === 'number' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {prop.type}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">
                        {prop.name}: {JSON.stringify(prop.defaultValue)}
                      </div>
                      {prop.description && (
                        <div className="text-xs text-gray-500 mt-1">{prop.description}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v14a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v14a4 4 0 004-4V5z" />
                  </svg>
                  Default Configuration
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="text-xs text-gray-600 font-mono whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {JSON.stringify(selectedComponent.defaultProps, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
            
            {/* Usage Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="font-semibold text-blue-900 mb-2 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Usage Tips
              </h5>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Drag this component from the palette to your canvas</li>
                <li>• Select the component to modify its properties in the properties panel</li>
                <li>• Use the resize handles to adjust the component size</li>
                <li>• Components can be nested inside container components</li>
              </ul>
            </div>
          </div>
          
          {/* Modal Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200"
              >
                Close Preview
              </button>
              <span className="text-sm text-gray-500">
                📝 Ready to use in your app
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleOpenBuilder}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-all duration-200 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <span>Open Builder</span>
              </button>
              <button
                onClick={() => {
                  handleUseInBuilder(selectedComponent);
                  setShowPreview(false);
                }}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 font-semibold transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
                <span>Use in Builder</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Component Library</h1>
          <p className="mt-2 text-sm text-gray-700">
            Browse and manage reusable components for your applications. Total: {allComponentsList.length} components
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none flex items-center space-x-3">
          {/* View Mode Toggle */}
          <div className="flex rounded-lg bg-gray-100 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                viewMode === 'grid'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          
          <button
            onClick={handleOpenBuilder}
            className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span className="relative z-10 flex items-center space-x-2">
              <svg className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>🚀 Open App Builder</span>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-0 transition-opacity duration-300 group-hover:opacity-20"></div>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <input
            type="text"
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border-0 py-2 pl-3 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
          />
        </div>
        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
          >
            <option value="all">All Categories</option>
            <option value="layout">📦 Layout</option>
            <option value="form">📝 Form</option>
            <option value="display">📄 Display</option>
            <option value="navigation">🧭 Navigation</option>
            <option value="media">🖼️ Media</option>
            <option value="advanced">⚡ Advanced</option>
          </select>
        </div>
      </div>

      {/* Components Display */}
      {filteredComponents.length === 0 ? (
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
              strokeWidth={1}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No components found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || categoryFilter !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'No components available yet.'}
          </p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredComponents.map((component) => (
                <div
                  key={component.id}
                  className="group relative bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200"
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{component.icon}</span>
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">{component.name}</h3>
                          <p className="text-xs text-gray-500">{component.type}</p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium border ${getCategoryColor(component.category)}`}>
                        {getCategoryIcon(component.category)} {component.category}
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-600 mb-3">
                      <span className="font-medium">{component.properties.length}</span> properties available
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => handlePreviewComponent(component)}
                        className="group flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm font-medium transition-all duration-200 hover:bg-blue-50 px-2 py-1 rounded"
                      >
                        <svg className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>Preview</span>
                      </button>
                      <button
                        onClick={() => handleUseInBuilder(component)}
                        className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
                      >
                        <span className="relative z-10 flex items-center space-x-1">
                          <svg className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                          </svg>
                          <span>Use in Builder</span>
                        </span>
                        <div className="absolute inset-0 bg-white opacity-0 transition-opacity duration-200 group-hover:opacity-10"></div>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {filteredComponents.map((component) => (
                  <li key={component.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <div className="px-4 py-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className="text-2xl">{component.icon}</span>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-sm font-medium text-gray-900">{component.name}</h3>
                            <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium border ${getCategoryColor(component.category)}`}>
                              {getCategoryIcon(component.category)} {component.category}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{component.type} component with {component.properties.length} properties</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handlePreviewComponent(component)}
                          className="group flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                        >
                          <svg className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => handleUseInBuilder(component)}
                          className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
                        >
                          <span className="relative z-10 flex items-center space-x-2">
                            <svg className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                            </svg>
                            <span>Use in Builder</span>
                          </span>
                          <div className="absolute inset-0 bg-white opacity-0 transition-opacity duration-200 group-hover:opacity-10"></div>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      
      {/* Statistics */}
      <div className="mt-8 bg-gray-50 rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-center">
          {Object.entries(componentLibrary).map(([category, components]) => (
            <div key={category} className="">
              <div className="text-lg font-semibold text-gray-900">{(components as ComponentConfig[]).length}</div>
              <div className="text-xs text-gray-600 capitalize flex items-center justify-center space-x-1">
                <span>{getCategoryIcon(category)}</span>
                <span>{category}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Preview Modal */}
      {showPreview && <ComponentPreviewModal />}
    </div>
  );
};
