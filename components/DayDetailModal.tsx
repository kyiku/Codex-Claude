import React, { useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { Shift } from '../types';
import { XIcon, UsersIcon } from './Icons';
import { UserContext } from '../contexts/UserContext';

interface DayDetailModalProps {
  date: Date;
  onClose: () => void;
}

const DayDetailModal: React.FC<DayDetailModalProps> = ({ date, onClose }) => {
  const { users: orderedUsers } = useContext(UserContext);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchShiftsForDay = async () => {
      setIsLoading(true);
      try {
        const dateString = date.toISOString().split('T')[0];
        const dailyShifts = await api.getShiftsForDay(dateString);

        // Sort shifts based on the global user order from UserContext
        const orderedUserIds = orderedUsers.map(u => u.id);
        const sortedShifts = dailyShifts.sort((a, b) => {
            const indexA = orderedUserIds.indexOf(a.userId);
            const indexB = orderedUserIds.indexOf(b.userId);
            if (indexA !== -1 && indexB !== -1) {
                return indexA - indexB;
            }
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.userName.localeCompare(b.userName); // Fallback for users not in the ordered list (e.g., admins)
        });

        setShifts(sortedShifts);
      } catch (error) {
        console.error('Failed to fetch shifts for the day:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchShiftsForDay();
  }, [date, orderedUsers]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-800 flex items-center">
            <UsersIcon className="w-6 h-6 mr-2 text-primary" />
            {date.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })} の出勤者
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200">
            <XIcon className="w-6 h-6 text-slate-600" />
          </button>
        </div>
        
        <div className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <p className="text-slate-500 text-center py-4">読み込み中...</p>
          ) : shifts.length > 0 ? (
            <ul className="space-y-3">
              {shifts.map(shift => (
                <li key={shift.id} className="p-3 bg-slate-50 rounded-md border border-slate-200">
                  <p className="font-bold text-slate-800">{shift.userName}</p>
                  <p className="text-slate-600">{shift.startTime} - {shift.endTime}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 text-center py-4">この日の承認済みシフトはありません。</p>
          )}
        </div>

        <div className="flex justify-end mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200">
              閉じる
            </button>
        </div>
      </div>
    </div>
  );
};

export default DayDetailModal;
