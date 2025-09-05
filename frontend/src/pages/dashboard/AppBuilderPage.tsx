import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import apiClient from '@/services/apiClient';
import toast from 'react-hot-toast';

interface App {
  id: string;
  name: string;
  description: string;
  app_type: 'web_app' | 'mobile_app' | 'dashboard' | 'landing_page';
  status: 'draft' | 'published' | 'deployed';
  created_at: string;
  updated_at: string;
}

interface NewAppForm {
  name: string;
  description: string;
  app_type: 'web_app' | 'mobile_app' | 'dashboard' | 'landing_page';
  ai_prompt: string;
}

export const AppBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { appId } = useParams();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(!appId);
  const [currentApp, setCurrentApp] = useState<App | null>(null);
  const [newAppForm, setNewAppForm] = useState<NewAppForm>({
    name: '',
    description: '',
    app_type: 'web_app',
    ai_prompt: '',
  });

  useEffect(() => {
    if (appId && appId !== 'new') {
      loadApp(appId);
    }
  }, [appId]);

  const loadApp = async (id: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/api/v1/apps/${id}`);
      setCurrentApp(response.data);
      setIsCreating(false);
    } catch (error: any) {
      console.error('Failed to load app:', error);
      toast.error('Failed to load app');
      navigate('/dashboard/apps');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppForm.name.trim()) {
      toast.error('App name is required');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.post('/api/v1/apps', newAppForm);
      const newApp = response.data;
      setCurrentApp(newApp);
      setIsCreating(false);
      toast.success('App created successfully');
      navigate(`/apps/${newApp.id}/builder`);
    } catch (error: any) {
      console.error('Failed to create app:', error);
      toast.error('Failed to create app');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!newAppForm.ai_prompt.trim()) {
      toast.error('Please describe your app idea first');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.post('/api/v1/ai/generate-app', {
        prompt: newAppForm.ai_prompt,
        app_type: newAppForm.app_type,
      });
      
      const generatedContent = response.data;
      setNewAppForm({
        ...newAppForm,
        name: generatedContent.name || newAppForm.name,
        description: generatedContent.description || newAppForm.description,
      });
      
      toast.success('AI generated app structure successfully');
    } catch (error: any) {
      console.error('Failed to generate with AI:', error);
      toast.error('Failed to generate app with AI');
    } finally {
      setIsLoading(false);
    }
  };

  const getAppTypeIcon = (type: string) => {
    switch (type) {
      case 'web_app':
        return (
          <svg className="h-8 w-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      case 'mobile_app':
        return (
          <svg className="h-8 w-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a1 1 0 001-1V4a1 1 0 00-1-1H8a1 1 0 00-1 1v16a1 1 0 001 1z" />
          </svg>
        );
      case 'dashboard':
        return (
          <svg className="h-8 w-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      case 'landing_page':
        return (
          <svg className="h-8 w-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Create new app form
  if (isCreating) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Create New App</h1>
            <p className="mt-2 text-lg text-gray-600">
              Start building your application with AI assistance or from scratch.
            </p>
          </div>

          <form onSubmit={handleCreateApp} className="mt-8 space-y-6">
            <div className="bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">App Details</h3>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      App Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={newAppForm.name}
                      onChange={(e) => setNewAppForm({ ...newAppForm, name: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="My Awesome App"
                    />
                  </div>
                  
                  <div className="sm:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      id="description"
                      rows={3}
                      value={newAppForm.description}
                      onChange={(e) => setNewAppForm({ ...newAppForm, description: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="What does your app do?"
                    />
                  </div>
                  
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      App Type *
                    </label>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {[
                        { value: 'web_app', label: 'Web App', desc: 'Interactive web application' },
                        { value: 'mobile_app', label: 'Mobile App', desc: 'Mobile-first application' },
                        { value: 'dashboard', label: 'Dashboard', desc: 'Analytics & data visualization' },
                        { value: 'landing_page', label: 'Landing Page', desc: 'Marketing website' },
                      ].map((type) => (
                        <label
                          key={type.value}
                          className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
                            newAppForm.app_type === type.value
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-300 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="app_type"
                            value={type.value}
                            checked={newAppForm.app_type === type.value}
                            onChange={(e) => setNewAppForm({ ...newAppForm, app_type: e.target.value as any })}
                            className="sr-only"
                          />
                          <div className="flex flex-col items-center text-center">
                            {getAppTypeIcon(type.value)}
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                              {type.label}
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                              {type.desc}
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Generation Section */}
            <div className="bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                  🤖 AI-Powered Generation (Optional)
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Describe your app idea and let AI generate the initial structure and components.
                </p>
                
                <div>
                  <label htmlFor="ai_prompt" className="block text-sm font-medium text-gray-700">
                    Describe your app idea
                  </label>
                  <textarea
                    id="ai_prompt"
                    rows={4}
                    value={newAppForm.ai_prompt}
                    onChange={(e) => setNewAppForm({ ...newAppForm, ai_prompt: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    placeholder="I want to build a task management app with user authentication, project boards, and team collaboration features..."
                  />
                </div>
                
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleGenerateWithAI}
                    disabled={!newAppForm.ai_prompt || isLoading}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate with AI
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => navigate('/apps')}
                className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
              >
                {isLoading ? 'Creating...' : 'Create App'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // App builder interface (placeholder)
  if (currentApp) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/apps')}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">{currentApp.name}</h1>
                  <p className="text-sm text-gray-500">{currentApp.description}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  Preview
                </button>
                <button className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                  Deploy
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Builder Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Component Library */}
          <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-4">Components</h3>
              <div className="space-y-2">
                <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100">
                  <div className="text-sm font-medium text-gray-900">Button</div>
                  <div className="text-xs text-gray-500">Interactive button component</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100">
                  <div className="text-sm font-medium text-gray-900">Text Input</div>
                  <div className="text-xs text-gray-500">Form input field</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100">
                  <div className="text-sm font-medium text-gray-900">Card</div>
                  <div className="text-xs text-gray-500">Content container</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100">
                  <div className="text-sm font-medium text-gray-900">Table</div>
                  <div className="text-xs text-gray-500">Data table component</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Canvas */}
          <div className="flex-1 bg-gray-100 p-8">
            <div className="bg-white rounded-lg shadow-sm h-full flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🚧</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  App Builder Coming Soon
                </h3>
                <p className="text-gray-500 mb-6 max-w-md">
                  The drag-and-drop app builder interface is currently under development. 
                  You'll be able to visually design your app components here.
                </p>
                <button
                  onClick={() => navigate('/apps')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Back to Apps
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Properties */}
          <div className="w-64 bg-white border-l border-gray-200 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-4">Properties</h3>
              <div className="text-sm text-gray-500">
                Select a component to edit its properties
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default state
  return (
    <div className="flex justify-center items-center h-64">
      <div className="text-center">
        <div className="text-6xl mb-4">📱</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No App Selected
        </h3>
        <p className="text-gray-500 mb-6">
          Create a new app or select an existing one to start building.
        </p>
        <button
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Create New App
        </button>
      </div>
    </div>
  );
};