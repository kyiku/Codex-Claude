import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { api } from '../services/api';
import { XIcon } from './Icons';

interface ShiftModalProps {
  date: Date;
  onClose: () => void;
  onShiftSubmitted: () => void;
}

const ShiftModal: React.FC<ShiftModalProps> = ({ date, onClose, onShiftSubmitted }) => {
  const { user } = useContext(AuthContext);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    const shiftData = {
      userId: user.id,
      date: date.toISOString().split('T')[0],
      startTime,
      endTime,
    };
    
    await api.submitShift(shiftData, user);
    setIsLoading(false);
    onShiftSubmitted();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {date.toLocaleDateString('ja-JP')} のシフトを提出
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200">
            <XIcon className="w-6 h-6 text-slate-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="startTime" className="block text-sm font-medium text-slate-700">開始時刻</label>
            <input 
              type="time" 
              id="startTime"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"
              required
            />
          </div>
          <div>
            <label htmlFor="endTime" className="block text-sm font-medium text-slate-700">終了時刻</label>
            <input 
              type="time" 
              id="endTime"
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
              className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200">
              キャンセル
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:bg-slate-400">
              {isLoading ? '提出中...' : 'シフトを提出'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShiftModal;