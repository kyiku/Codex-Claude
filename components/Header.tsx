import React, { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { View } from '../types';
import { HomeIcon, CalendarIcon, ClipboardListIcon, LogoutIcon, UsersGroupIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const { user, logout } = useContext(AuthContext);

  const navItemClasses = (view: View) =>
    `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
      currentView === view
        ? 'bg-sky-700 text-white'
        : 'text-sky-100 hover:bg-sky-600 hover:text-white'
    }`;

  return (
    <header className="bg-primary shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
               <h1 className="text-2xl font-bold text-white tracking-wider">ShiftPro</h1>
            </div>
            <nav className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <button
                  onClick={() => setCurrentView('home')}
                  className={navItemClasses('home')}
                >
                  <HomeIcon className="h-5 w-5 mr-2" />
                  ホーム
                </button>
                <button
                  onClick={() => setCurrentView('calendar')}
                  className={navItemClasses('calendar')}
                >
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  カレンダー
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView('matrix')}
                    className={navItemClasses('matrix')}
                  >
                    <UsersGroupIcon className="h-5 w-5 mr-2" />
                    シフト管理
                  </button>
                )}
                <button
                  onClick={() => setCurrentView('board')}
                  className={navItemClasses('board')}
                >
                  <ClipboardListIcon className="h-5 w-5 mr-2" />
                  掲示板
                </button>
              </div>
            </nav>
          </div>
          <div className="flex items-center">
            <div className="text-right mr-4">
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-sky-200">{user?.role === 'admin' ? '管理者' : 'ユーザー'}</p>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-full text-sky-200 hover:bg-sky-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-sky-700 focus:ring-white"
              aria-label="ログアウト"
            >
              <LogoutIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;