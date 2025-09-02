import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { api } from '../services/api';
import { XIcon } from './Icons';
import { Shift, ShiftStatus, User } from '../types';

interface AdminShiftModalProps {
  user: User;
  date: Date;
  shift?: Shift;
  onClose: () => void;
  onSave: () => void;
}

const AdminShiftModal: React.FC<AdminShiftModalProps> = ({ user, date, shift, onClose, onSave }) => {
  const [startTime, setStartTime] = useState(shift?.startTime || '09:00');
  const [endTime, setEndTime] = useState(shift?.endTime || '17:00');
  const [status, setStatus] = useState<ShiftStatus>(shift?.status || ShiftStatus.APPROVED);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const shiftData = {
      id: shift?.id,
      userId: user.id,
      date: date.toISOString().split('T')[0],
      startTime,
      endTime,
      status,
    };
    
    await api.adminUpsertShift(shiftData);
    setIsLoading(false);
    onSave();
  };

  const handleDelete = async () => {
    if (shift && window.confirm('このシフトを削除してもよろしいですか？')) {
        setIsLoading(true);
        await api.deleteShift(shift.id);
        setIsLoading(false);
        onSave();
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              {shift ? 'シフトを編集' : 'シフトを作成'}
            </h3>
            <p className="text-sm text-slate-500">{user.name} - {date.toLocaleDateString('ja-JP')}</p>
          </div>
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
           <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700">ステータス</label>
            <select
              id="status"
              value={status}
              onChange={e => setStatus(e.target.value as ShiftStatus)}
              className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"
            >
              <option value={ShiftStatus.APPROVED}>承認済</option>
              <option value={ShiftStatus.PENDING}>申請中</option>
              <option value={ShiftStatus.REJECTED}>却下済</option>
            </select>
          </div>
          <div className="flex justify-between items-center pt-4">
            <div>
              {shift && (
                <button type="button" onClick={handleDelete} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 disabled:opacity-50">
                  削除
                </button>
              )}
            </div>
            <div className="flex justify-end space-x-3">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200">
                キャンセル
              </button>
              <button type="submit" disabled={isLoading} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:bg-slate-400">
                {isLoading ? '保存中...' : 'シフトを保存'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminShiftModal;
