
import React, { useState, useMemo, useCallback } from 'react';
import { User } from './types';
import { AuthContext } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const authContextValue = useMemo(() => ({
    user: currentUser,
    login,
    logout,
  }), [currentUser, login, logout]);

  return (
    <AuthContext.Provider value={authContextValue}>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
        {currentUser ? <Dashboard /> : <LoginPage />}
      </div>
    </AuthContext.Provider>
  );
};

export default App;
