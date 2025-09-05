import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const { user, tenant } = useAuthStore();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      browser: true,
      mobile: false
    },
    privacy: {
      profileVisible: true,
      activityVisible: false,
      allowAnalytics: true
    },
    appearance: {
      theme: 'light',
      language: 'en',
      timezone: 'UTC'
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  const tabs = [
    { id: 'general', name: 'General', icon: '⚙️', description: 'Basic app settings' },
    { id: 'account', name: 'Account', icon: '👤', description: 'Account information' },
    { id: 'notifications', name: 'Notifications', icon: '🔔', description: 'Notification preferences' },
    { id: 'privacy', name: 'Privacy', icon: '🔒', description: 'Privacy & security' },
    { id: 'billing', name: 'Billing', icon: '💳', description: 'Subscription & billing' },
  ];

  const handleSettingsUpdate = async (category: string, newSettings: any) => {
    setIsLoading(true);
    try {
      // API call would go here
      setSettings(prev => ({
        ...prev,
        [category]: { ...prev[category as keyof typeof prev], ...newSettings }
      }));
      toast.success('Settings updated successfully!');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  };

  const ToggleSwitch: React.FC<{ enabled: boolean; onChange: (enabled: boolean) => void; disabled?: boolean }> = ({ 
    enabled, 
    onChange, 
    disabled = false 
  }) => (
    <button
      onClick={() => !disabled && onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        enabled ? 'bg-blue-600' : 'bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      disabled={disabled}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        enabled ? 'translate-x-5' : 'translate-x-0'
      }`} />
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-gray-600">
          Manage your account settings and preferences to customize your AppForge experience
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-50 border-blue-200 text-blue-700 border'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="text-lg mr-3">{tab.icon}</span>
                <div className="text-left">
                  <div className="font-medium">{tab.name}</div>
                  <div className="text-xs text-gray-500">{tab.description}</div>
                </div>
                {activeTab === tab.id && (
                  <svg className="ml-auto w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="bg-white shadow-sm rounded-xl border border-gray-200">
            <div className="p-6">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      General Settings
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-2">Organization</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-blue-800 mb-1">
                              Organization Name
                            </label>
                            <div className="text-sm text-blue-700">{tenant?.name || 'AppForge'}</div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-blue-800 mb-1">
                              Subdomain
                            </label>
                            <div className="text-sm text-blue-700">{tenant?.subdomain || 'demo'}.appforge.dev</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-2">Current Plan</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-800">Plan Type</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              tenant?.plan === 'free' ? 'bg-gray-100 text-gray-800' :
                              tenant?.plan === 'pro' ? 'bg-blue-100 text-blue-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {(tenant?.plan || 'free').charAt(0).toUpperCase() + (tenant?.plan || 'free').slice(1)}
                            </span>
                          </div>
                          <div className="text-xs text-green-600">
                            • {tenant?.max_apps || 3} apps included
                            <br />
                            • {tenant?.max_users || 1} user(s)
                            <br />
                            • {tenant?.max_storage_gb || 1}GB storage
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Appearance</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-sm font-medium text-gray-900">Theme</h5>
                          <p className="text-sm text-gray-500">Choose your preferred theme</p>
                        </div>
                        <select 
                          value={settings.appearance.theme}
                          onChange={(e) => handleSettingsUpdate('appearance', { theme: e.target.value })}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="light">Light</option>
                          <option value="dark">Dark</option>
                          <option value="auto">Auto</option>
                        </select>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-sm font-medium text-gray-900">Language</h5>
                          <p className="text-sm text-gray-500">Select your preferred language</p>
                        </div>
                        <select 
                          value={settings.appearance.language}
                          onChange={(e) => handleSettingsUpdate('appearance', { language: e.target.value })}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="en">English</option>
                          <option value="es">Español</option>
                          <option value="fr">Français</option>
                          <option value="de">Deutsch</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Settings */}
              {activeTab === 'account' && (
                <div className="space-y-6">
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Account Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={user?.full_name || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={user?.email || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none"
                          disabled
                        />
                        <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Account Actions</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div>
                          <h5 className="text-sm font-medium text-yellow-900">Change Password</h5>
                          <p className="text-sm text-yellow-700">Update your account password</p>
                        </div>
                        <button className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200 text-sm font-medium">
                          Change Password
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                        <div>
                          <h5 className="text-sm font-medium text-red-900">Delete Account</h5>
                          <p className="text-sm text-red-700">Permanently delete your account and all data</p>
                        </div>
                        <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium">
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h6v-6H4v6zM13 3h6v6h-6V3z" />
                      </svg>
                      Notification Preferences
                    </h3>
                    
                    <div className="space-y-6">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-3">Email Notifications</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-blue-800">App Updates</h5>
                              <p className="text-sm text-blue-600">Get notified when your apps are deployed or updated</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.notifications.email} 
                              onChange={(enabled) => handleSettingsUpdate('notifications', { email: enabled })}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-blue-800">Team Activity</h5>
                              <p className="text-sm text-blue-600">Receive updates about team member activities</p>
                            </div>
                            <ToggleSwitch 
                              enabled={true} 
                              onChange={() => {}}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-blue-800">Weekly Reports</h5>
                              <p className="text-sm text-blue-600">Get weekly usage and performance reports</p>
                            </div>
                            <ToggleSwitch 
                              enabled={false} 
                              onChange={() => {}}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-3">Browser Notifications</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-green-800">Real-time Updates</h5>
                              <p className="text-sm text-green-600">Show browser notifications for important events</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.notifications.browser} 
                              onChange={(enabled) => handleSettingsUpdate('notifications', { browser: enabled })}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-green-800">Build Completion</h5>
                              <p className="text-sm text-green-600">Notify when app builds are completed</p>
                            </div>
                            <ToggleSwitch 
                              enabled={true} 
                              onChange={() => {}}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <h4 className="font-medium text-purple-900 mb-3">Mobile Notifications</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-purple-800">Push Notifications</h5>
                              <p className="text-sm text-purple-600">Receive push notifications on mobile devices</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.notifications.mobile} 
                              onChange={(enabled) => handleSettingsUpdate('notifications', { mobile: enabled })}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-purple-800">Critical Alerts</h5>
                              <p className="text-sm text-purple-600">Important alerts even when app is closed</p>
                            </div>
                            <ToggleSwitch 
                              enabled={false} 
                              onChange={() => {}}
                              disabled={!settings.notifications.mobile}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Notification Schedule</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quiet Hours Start
                        </label>
                        <input
                          type="time"
                          defaultValue="22:00"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quiet Hours End
                        </label>
                        <input
                          type="time"
                          defaultValue="08:00"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Settings */}
              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Privacy & Security
                    </h3>
                    
                    <div className="space-y-6">
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <h4 className="font-medium text-red-900 mb-3">Profile Visibility</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-red-800">Public Profile</h5>
                              <p className="text-sm text-red-600">Make your profile visible to other users</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.privacy.profileVisible} 
                              onChange={(enabled) => handleSettingsUpdate('privacy', { profileVisible: enabled })}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-red-800">Activity Status</h5>
                              <p className="text-sm text-red-600">Show when you're online and active</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.privacy.activityVisible} 
                              onChange={(enabled) => handleSettingsUpdate('privacy', { activityVisible: enabled })}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <h4 className="font-medium text-orange-900 mb-3">Data & Analytics</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-orange-800">Usage Analytics</h5>
                              <p className="text-sm text-orange-600">Help improve AppForge by sharing usage data</p>
                            </div>
                            <ToggleSwitch 
                              enabled={settings.privacy.allowAnalytics} 
                              onChange={(enabled) => handleSettingsUpdate('privacy', { allowAnalytics: enabled })}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-orange-800">Error Reporting</h5>
                              <p className="text-sm text-orange-600">Automatically report errors to help us fix issues</p>
                            </div>
                            <ToggleSwitch 
                              enabled={true} 
                              onChange={() => {}}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <h4 className="font-medium text-gray-900 mb-3">Data Management</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-gray-800">Export My Data</h5>
                              <p className="text-sm text-gray-600">Download a copy of your data</p>
                            </div>
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
                              Export Data
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <h5 className="text-sm font-medium text-gray-800">Data Retention</h5>
                              <p className="text-sm text-gray-600">How long we keep your data</p>
                            </div>
                            <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                              <option value="1year">1 Year</option>
                              <option value="2years">2 Years</option>
                              <option value="5years">5 Years</option>
                              <option value="forever">Forever</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Security Settings</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                        <div>
                          <h5 className="text-sm font-medium text-green-900">Two-Factor Authentication</h5>
                          <p className="text-sm text-green-700">Add an extra layer of security to your account</p>
                        </div>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 text-sm font-medium">
                          Enable 2FA
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div>
                          <h5 className="text-sm font-medium text-blue-900">Session Management</h5>
                          <p className="text-sm text-blue-700">View and manage active sessions</p>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
                          Manage Sessions
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Billing Settings */}
              {activeTab === 'billing' && (
                <div className="space-y-6">
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Billing & Subscription
                    </h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-3">Current Plan</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-800">Plan</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              tenant?.plan === 'free' ? 'bg-gray-100 text-gray-800' :
                              tenant?.plan === 'pro' ? 'bg-blue-100 text-blue-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {(tenant?.plan || 'free').charAt(0).toUpperCase() + (tenant?.plan || 'free').slice(1)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-800">Price</span>
                            <span className="text-sm text-green-700">$0/month</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-800">Next Billing</span>
                            <span className="text-sm text-green-700">N/A</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-3">Usage This Month</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">Apps Created</span>
                            <span className="text-sm text-blue-700">2 / {tenant?.max_apps || 3}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">Storage Used</span>
                            <span className="text-sm text-blue-700">0.2GB / {tenant?.max_storage_gb || 1}GB</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">API Calls</span>
                            <span className="text-sm text-blue-700">1,234 / 10,000</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Available Plans</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Free Plan */}
                      <div className={`p-4 rounded-lg border-2 ${
                        tenant?.plan === 'free' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                      }`}>
                        <div className="text-center">
                          <h5 className="text-lg font-semibold text-gray-900">Free</h5>
                          <p className="text-2xl font-bold text-gray-900 mt-2">$0<span className="text-sm font-normal text-gray-500">/month</span></p>
                          <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>• 3 apps</li>
                            <li>• 1GB storage</li>
                            <li>• Basic support</li>
                            <li>• Community access</li>
                          </ul>
                          <button 
                            disabled={tenant?.plan === 'free'}
                            className={`mt-4 w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200 ${
                              tenant?.plan === 'free' 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                : 'bg-gray-600 text-white hover:bg-gray-700'
                            }`}
                          >
                            {tenant?.plan === 'free' ? 'Current Plan' : 'Downgrade'}
                          </button>
                        </div>
                      </div>
                      
                      {/* Pro Plan */}
                      <div className={`p-4 rounded-lg border-2 ${
                        tenant?.plan === 'pro' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                      }`}>
                        <div className="text-center">
                          <h5 className="text-lg font-semibold text-gray-900">Pro</h5>
                          <p className="text-2xl font-bold text-gray-900 mt-2">$19<span className="text-sm font-normal text-gray-500">/month</span></p>
                          <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>• 20 apps</li>
                            <li>• 10GB storage</li>
                            <li>• Priority support</li>
                            <li>• Advanced features</li>
                          </ul>
                          <button className={`mt-4 w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200 ${
                            tenant?.plan === 'pro' 
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}>
                            {tenant?.plan === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
                          </button>
                        </div>
                      </div>
                      
                      {/* Enterprise Plan */}
                      <div className={`p-4 rounded-lg border-2 ${
                        tenant?.plan === 'enterprise' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                      }`}>
                        <div className="text-center">
                          <h5 className="text-lg font-semibold text-gray-900">Enterprise</h5>
                          <p className="text-2xl font-bold text-gray-900 mt-2">$99<span className="text-sm font-normal text-gray-500">/month</span></p>
                          <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>• Unlimited apps</li>
                            <li>• 100GB storage</li>
                            <li>• 24/7 support</li>
                            <li>• White-label</li>
                          </ul>
                          <button className={`mt-4 w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200 ${
                            tenant?.plan === 'enterprise' 
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                              : 'bg-purple-600 text-white hover:bg-purple-700'
                          }`}>
                            {tenant?.plan === 'enterprise' ? 'Current Plan' : 'Contact Sales'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Payment Method</h4>
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-6 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">
                            VISA
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">•••• •••• •••• 4242</p>
                            <p className="text-xs text-gray-500">Expires 12/25</p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button className="px-3 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium">
                            Edit
                          </button>
                          <button className="px-3 py-2 text-red-600 hover:text-red-800 text-sm font-medium">
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Billing History</h4>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Dec 1, 2024</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Pro Plan - Monthly</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$19.00</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Paid
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" colSpan={4}>
                              No more billing history
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
