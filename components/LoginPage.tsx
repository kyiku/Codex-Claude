import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { api } from '../services/api';
import { LoginIcon } from './Icons';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('taro.tanaka@example.com');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await api.login(email);
      if (user) {
        login(user);
      } else {
        setError('無効なメールアドレス、またはユーザーが見つかりません。');
      }
    } catch (err) {
      setError('エラーが発生しました。もう一度お試しください。');
    } finally {
      setIsLoading(false);
    }
  };
  
  const quickLogin = async (loginEmail: string) => {
    setEmail(loginEmail);
    setIsLoading(true);
    setError('');
    try {
      const user = await api.login(loginEmail);
      if (user) {
        login(user);
      } else {
        setError('ユーザーが見つかりません。');
      }
    } catch (err) {
      setError('エラーが発生しました。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-primary tracking-wider">ShiftPro</h1>
            <p className="mt-2 text-slate-600">おかえりなさい！ログインしてください。</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              メールアドレス
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light disabled:bg-slate-400 transition-colors"
            >
              {isLoading ? 'サインイン中...' : 'サインイン'}
            </button>
          </div>
        </form>
         <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">または、以下のアカウントでクイックログイン</span>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => quickLogin('taro.tanaka@example.com')} className="w-full inline-flex justify-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-sm font-medium text-slate-500 hover:bg-slate-50">
              ユーザー (太郎)
            </button>
             <button onClick={() => quickLogin('ichiro.suzuki@example.com')} className="w-full inline-flex justify-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-sm font-medium text-slate-500 hover:bg-slate-50">
              管理者 (一郎)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;