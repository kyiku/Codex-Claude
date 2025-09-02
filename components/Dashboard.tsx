import React, { useState, useContext, useEffect, useMemo } from 'react';
import { View, User } from '../types';
import Header from './Header';
import CalendarView from './CalendarView';
import BoardView from './BoardView';
import HomeView from './HomeView';
import MatrixView from './MatrixView';
import { AuthContext } from '../contexts/AuthContext';
import { UserContext } from '../contexts/UserContext';
import { api } from '../services/api';


const Dashboard: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [currentView, setCurrentView] = useState<View>('home');
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const allUsers = await api.getAllUsers();
        setUsers(allUsers);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };
    fetchUsers();
  }, []);

  const userContextValue = useMemo(() => ({ users, setUsers }), [users]);

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView setCurrentView={setCurrentView} />;
      case 'calendar':
        return <CalendarView />;
      case 'board':
        return <BoardView />;
      case 'matrix':
        return user?.role === 'admin' ? <MatrixView /> : <HomeView setCurrentView={setCurrentView} />;
      default:
        return <HomeView setCurrentView={setCurrentView} />;
    }
  };

  return (
    <UserContext.Provider value={userContextValue}>
      <div className="flex flex-col h-screen">
        <Header currentView={currentView} setCurrentView={setCurrentView} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-100">
          {renderView()}
        </main>
      </div>
    </UserContext.Provider>
  );
};

export default Dashboard;
