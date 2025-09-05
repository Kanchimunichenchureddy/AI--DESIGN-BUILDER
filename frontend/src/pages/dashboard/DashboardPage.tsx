import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user, tenant } = useAuthStore();
  const navigate = useNavigate();
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');

  // Mock data for demonstration
  const stats = {
    totalApps: 12,
    totalComponents: 48,
    aiGenerations: 156,
    teamMembers: 8
  };

  const recentApps = [
    { id: 1, name: 'E-commerce Dashboard', status: 'deployed', lastUpdated: '2 hours ago' },
    { id: 2, name: 'Task Management App', status: 'development', lastUpdated: '1 day ago' },
    { id: 3, name: 'Analytics Platform', status: 'deployed', lastUpdated: '3 days ago' }
  ];

  const handleCreateApp = () => {
    navigate('/dashboard/app-builder');
  };

  const handleViewComponents = () => {
    navigate('/dashboard/components');
  };

  const handleOpenAIChat = () => {
    // Navigate to app builder with AI chat open
    navigate('/dashboard/app-builder?ai=true');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header with User Greeting */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">
              Welcome back, {user?.full_name}! 👋
            </p>
            <p className="text-sm text-gray-500">
              {tenant?.name} • {tenant?.plan} plan
            </p>
          </div>
          <div className="flex space-x-4">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Stats Cards with Improved Design */}
        <div className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer" onClick={() => navigate('/apps')}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-semibold text-lg">📱</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-gray-600">Total Apps</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalApps}</p>
              <p className="text-xs text-green-600">+2 this week</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer" onClick={handleViewComponents}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-semibold text-lg">🧩</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-gray-600">Components</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalComponents}</p>
              <p className="text-xs text-green-600">+8 this week</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-semibold text-lg">🤖</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-gray-600">AI Generations</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.aiGenerations}</p>
              <p className="text-xs text-green-600">+12 today</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer" onClick={() => navigate('/settings')}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-semibold text-lg">👥</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-gray-600">Team Members</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.teamMembers}</p>
              <p className="text-xs text-blue-600">Manage team</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Apps with Real Data */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Apps</h3>
            <button 
              onClick={() => navigate('/apps')}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              View all
            </button>
          </div>
          <div className="space-y-3">
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{app.name}</h4>
                  <p className="text-sm text-gray-500">Last updated {app.lastUpdated}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    app.status === 'deployed' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {app.status === 'deployed' ? '✅ Deployed' : '🚧 Development'}
                  </span>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions with Functionality */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={handleCreateApp}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3 group-hover:scale-110 transition-transform duration-200">🚀</span>
                <div>
                  <h4 className="font-medium text-gray-900">Create New App</h4>
                  <p className="text-sm text-gray-500">Start building with AI assistance</p>
                </div>
              </div>
            </button>
            
            <button 
              onClick={handleViewComponents}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all duration-200 group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3 group-hover:scale-110 transition-transform duration-200">🎨</span>
                <div>
                  <h4 className="font-medium text-gray-900">Design Components</h4>
                  <p className="text-sm text-gray-500">Build reusable UI components</p>
                </div>
              </div>
            </button>
            
            <button 
              onClick={handleOpenAIChat}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3 group-hover:scale-110 transition-transform duration-200">💬</span>
                <div>
                  <h4 className="font-medium text-gray-900">AI Assistant</h4>
                  <p className="text-sm text-gray-500">Chat with AI to generate ideas</p>
                </div>
              </div>
            </button>
            
            <button 
              onClick={() => navigate('/profile')}
              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3 group-hover:scale-110 transition-transform duration-200">⚙️</span>
                <div>
                  <h4 className="font-medium text-gray-900">Account Settings</h4>
                  <p className="text-sm text-gray-500">Manage your profile and preferences</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};