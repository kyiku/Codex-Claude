import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Shift, Post, ShiftStatus, View } from '../types';
import { ClockIcon, BellIcon, DocumentTextIcon, CalendarIcon, ClipboardListIcon } from './Icons';

interface HomeViewProps {
  setCurrentView: (view: View) => void;
}

const getStatusInfo = (status: ShiftStatus) => {
    switch (status) {
        case ShiftStatus.APPROVED: return { text: '承認済', color: 'text-status_approved' };
        case ShiftStatus.PENDING: return { text: '申請中', color: 'text-status_pending' };
        case ShiftStatus.REJECTED: return { text: '却下済', color: 'text-status_rejected' };
        default: return { text: '不明', color: 'text-slate-500' };
    }
};

const HomeView: React.FC<HomeViewProps> = ({ setCurrentView }) => {
  const { user } = useContext(AuthContext);
  const [todayShifts, setTodayShifts] = useState<Shift[]>([]);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [latestPost, setLatestPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setIsLoading(true);

      // Mock data is in 2025, so we hardcode the date for demonstration
      const mockToday = new Date('2025-10-05');
      const monthString = `${mockToday.getFullYear()}-${(mockToday.getMonth() + 1).toString().padStart(2, '0')}`;
      const todayString = mockToday.toISOString().split('T')[0];
      
      try {
        const shiftsPromise = user.role === 'admin'
            ? api.getAllShifts(monthString)
            : api.getShifts(monthString, user);

        const [shiftsResponse, posts] = await Promise.all([
            shiftsPromise,
            api.getPosts()
        ]);
        
        const { shifts } = shiftsResponse;

        const userTodayShifts = shifts.filter(s => s.date === todayString && s.userId === user.id);
        setTodayShifts(userTodayShifts);

        const pending = (user.role === 'admin' 
            ? shifts.filter(s => s.status === ShiftStatus.PENDING)
            : shifts.filter(s => s.userId === user.id && s.status === ShiftStatus.PENDING)
        ).slice(0, 5);
        setPendingShifts(pending);

        if (posts.length > 0) {
          setLatestPost(posts[0]);
        }
      } catch (error) {
        console.error("Failed to fetch home data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);
  
  const greeting = `ようこそ、${user?.name}さん！`;

  if (isLoading) {
    return <div className="text-center p-8">データを読み込んでいます...</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-slate-800">{greeting}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
            {/* Today's Shift Card */}
            <div className="bg-white p-6 rounded-lg shadow-md">
               <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center"><ClockIcon className="w-6 h-6 mr-2 text-primary"/>今日のあなたのシフト</h2>
               {todayShifts.length > 0 ? (
                 <div className="space-y-3">
                    {todayShifts.map(shift => (
                        <div key={shift.id} className="p-3 bg-sky-50 rounded-lg border border-sky-200">
                           <p className="font-semibold">{shift.startTime} - {shift.endTime}</p>
                           <p className={`text-sm font-bold ${getStatusInfo(shift.status).color}`}>{getStatusInfo(shift.status).text}</p>
                        </div>
                    ))}
                 </div>
               ) : (
                 <p className="text-slate-500">今日のシフトはありません。</p>
               )}
            </div>
            
            {/* Pending Shifts Card */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center">
                  <BellIcon className="w-6 h-6 mr-2 text-primary"/>
                {user?.role === 'admin' ? '承認待ちのシフト' : '申請中のシフト'}
              </h2>
              {pendingShifts.length > 0 ? (
                 <ul className="space-y-2">
                    {pendingShifts.map(shift => (
                       <li key={shift.id} className="text-sm p-3 bg-amber-50 rounded-lg border border-amber-200">
                           {user?.role === 'admin' && <span className="font-bold">{shift.userName}</span>}
                           <span className="ml-2">{new Date(shift.date).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })}</span>
                           <span className="ml-2">{shift.startTime} - {shift.endTime}</span>
                       </li>
                    ))}
                 </ul>
               ) : (
                 <p className="text-slate-500">{user?.role === 'admin' ? '承認待ちのシフトはありません。' : '申請中のシフトはありません。'}</p>
               )}
            </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-1 space-y-6">
            {/* Quick Access Card */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-slate-700 mb-4">クイックアクセス</h2>
                <div className="space-y-3">
                  <button onClick={() => setCurrentView('calendar')} className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark transition-colors">
                    <CalendarIcon className="w-5 h-5 mr-2" />
                    カレンダーを見る
                  </button>
                  <button onClick={() => setCurrentView('board')} className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-secondary rounded-md hover:bg-secondary-dark transition-colors">
                    <ClipboardListIcon className="w-5 h-5 mr-2" />
                    掲示板を見る
                  </button>
                </div>
            </div>

            {/* Latest Post Card */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center"><DocumentTextIcon className="w-6 h-6 mr-2 text-primary"/>最新のお知らせ</h2>
              {latestPost ? (
                <div>
                  <h3 className="font-bold text-primary-dark">{latestPost.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-3">{latestPost.content}</p>
                  <button onClick={() => setCurrentView('board')} className="text-sm font-semibold text-primary hover:underline mt-3">
                    掲示板で続きを読む &rarr;
                  </button>
                </div>
              ) : (
                <p className="text-slate-500">お知らせはありません。</p>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default HomeView;