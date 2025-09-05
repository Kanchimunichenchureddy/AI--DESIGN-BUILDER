import React from 'react';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import {
  BellIcon,
  Cog6ToothIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="flex items-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Welcome back, {user?.full_name?.split(' ')[0] || 'User'}
        </h2>
      </div>

      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <button
          type="button"
          className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg transition-colors duration-200"
        >
          <span className="sr-only">View notifications</span>
          <BellIcon className="h-5 w-5" />
        </button>

        {/* User Menu */}
        <Menu as="div" className="relative">
          <div>
            <Menu.Button className="flex items-center max-w-xs bg-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200">
              <span className="sr-only">Open user menu</span>
              {user?.avatar_url ? (
                <img
                  className="h-8 w-8 rounded-lg"
                  src={user.avatar_url}
                  alt={user.full_name}
                />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
                  <span className="text-sm font-medium text-white">
                    {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
            </Menu.Button>
          </div>
          
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-2 w-48 bg-white rounded-lg shadow-large ring-1 ring-black ring-opacity-5 focus:outline-none">
              <div className="py-1">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => navigate('/dashboard/profile')}
                      className={clsx(
                        'w-full text-left px-4 py-2 text-sm flex items-center',
                        active ? 'bg-gray-50 text-gray-900' : 'text-gray-700'
                      )}
                    >
                      <UserIcon className="mr-3 h-4 w-4" />
                      Profile
                    </button>
                  )}
                </Menu.Item>
                
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => navigate('/dashboard/settings')}
                      className={clsx(
                        'w-full text-left px-4 py-2 text-sm flex items-center',
                        active ? 'bg-gray-50 text-gray-900' : 'text-gray-700'
                      )}
                    >
                      <Cog6ToothIcon className="mr-3 h-4 w-4" />
                      Settings
                    </button>
                  )}
                </Menu.Item>
                
                <div className="border-t border-gray-100 my-1" />
                
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={handleLogout}
                      className={clsx(
                        'w-full text-left px-4 py-2 text-sm flex items-center text-red-600',
                        active ? 'bg-red-50' : ''
                      )}
                    >
                      <ArrowRightOnRectangleIcon className="mr-3 h-4 w-4" />
                      Sign out
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </header>
  );
};