import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { Shift, ShiftStatus } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { api } from '../services/api';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from './Icons';
import ShiftModal from './ShiftModal';
import DayDetailModal from './DayDetailModal';

const CalendarView: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [currentDate, setCurrentDate] = useState(new Date('2025-10-01'));
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
    const [isDayDetailModalOpen, setIsDayDetailModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const monthString = useMemo(() => {
        return `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
    }, [currentDate]);

    const fetchShifts = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const response = await api.getShifts(monthString, user);
            setShifts(response.shifts);
        } catch (error) {
            console.error("Failed to fetch shifts:", error);
        } finally {
            setIsLoading(false);
        }
    }, [monthString, user]);

    useEffect(() => {
        fetchShifts();
    }, [fetchShifts]);

    const handleStatusChange = async (shiftId: number, status: ShiftStatus) => {
        await api.updateShiftStatus(shiftId, status);
        fetchShifts();
    };

    const handleDelete = async (shiftId: number) => {
        if (window.confirm('このシフトを削除してもよろしいですか？')) {
            await api.deleteShift(shiftId);
            fetchShifts();
        }
    };

    const openShiftModal = (date: Date) => {
        setSelectedDate(date);
        setIsShiftModalOpen(true);
    };
    
    const openDayDetailModal = (date: Date) => {
        setSelectedDate(date);
        setIsDayDetailModalOpen(true);
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: firstDayOfMonth });

    const getStatusClasses = (status: ShiftStatus) => {
        switch (status) {
            case ShiftStatus.APPROVED: return 'bg-status_approved/20 border-l-4 border-status_approved';
            case ShiftStatus.PENDING: return 'bg-status_pending/20 border-l-4 border-status_pending';
            case ShiftStatus.REJECTED: return 'bg-status_rejected/20 border-l-4 border-status_rejected';
            default: return 'bg-slate-100 border-l-4 border-slate-400';
        }
    };
    
    const exportToCSV = () => {
        const headers = ['ユーザー名', '日付', '開始時刻', '終了時刻', 'ステータス'];
        const rows = shifts.map(shift => [shift.userName, shift.date, shift.startTime, shift.endTime, shift.status]);
        let csvContent = "\uFEFF" + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `shifts_${monthString}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-4">
                    <h2 className="text-2xl font-bold text-slate-800">
                        {currentDate.toLocaleString('ja-JP', { year: 'numeric', month: 'long' })}
                    </h2>
                    <div className="flex space-x-1">
                        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-slate-100 transition-colors"><ChevronLeftIcon className="w-6 h-6" /></button>
                        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-slate-100 transition-colors"><ChevronRightIcon className="w-6 h-6" /></button>
                    </div>
                </div>
                 <button onClick={exportToCSV} className="px-4 py-2 text-sm font-medium text-white bg-secondary rounded-md hover:bg-secondary-dark transition-colors">
                    CSVにエクスポート
                </button>
            </div>
            
            <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200">
                {['日', '月', '火', '水', '木', '金', '土'].map(day => (
                    <div key={day} className="text-center py-2 font-semibold text-sm text-slate-600 bg-slate-50">{day}</div>
                ))}
                
                {emptyDays.map((_, index) => <div key={`empty-${index}`} className="bg-slate-50"></div>)}
                
                {calendarDays.map(day => {
                    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                    const dayString = date.toISOString().split('T')[0];
                    const dayShifts = shifts.filter(s => s.date === dayString);
                    
                    return (
                        <div 
                            key={day} 
                            className="bg-white p-2 min-h-[120px] relative group cursor-pointer hover:bg-slate-50 transition-colors"
                            onClick={() => openDayDetailModal(date)}
                        >
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-slate-700">{day}</span>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); openShiftModal(date); }} 
                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-primary-light text-white hover:bg-primary z-10"
                                    aria-label={`${day}のシフトを追加`}
                                >
                                    <PlusIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="mt-1 space-y-1">
                                {dayShifts.map(shift => (
                                    <div key={shift.id} className={`p-1.5 rounded-md text-xs ${getStatusClasses(shift.status)}`}>
                                        <p className="font-bold text-slate-800">{user?.role === 'admin' ? shift.userName : 'あなたのシフト'}</p>
                                        <p className="text-slate-600">{shift.startTime} - {shift.endTime}</p>
                                        {user?.role === 'admin' && shift.status === ShiftStatus.PENDING && (
                                            <div className="flex items-center space-x-1 mt-1">
                                                <button onClick={(e) => { e.stopPropagation(); handleStatusChange(shift.id, ShiftStatus.APPROVED);}} className="text-green-600 hover:text-green-800"><CheckCircleIcon className="w-4 h-4" /></button>
                                                <button onClick={(e) => { e.stopPropagation(); handleStatusChange(shift.id, ShiftStatus.REJECTED);}} className="text-red-600 hover:text-red-800"><XCircleIcon className="w-4 h-4" /></button>
                                            </div>
                                        )}
                                        {user?.id === shift.userId && shift.status === ShiftStatus.PENDING && (
                                            <div className="flex items-center mt-1">
                                                <button onClick={(e) => { e.stopPropagation(); handleDelete(shift.id);}} className="text-red-600 hover:text-red-800"><TrashIcon className="w-4 h-4" /></button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {isShiftModalOpen && selectedDate && (
                <ShiftModal 
                    date={selectedDate}
                    onClose={() => setIsShiftModalOpen(false)}
                    onShiftSubmitted={fetchShifts}
                />
            )}
            {isDayDetailModalOpen && selectedDate && (
                <DayDetailModal
                    date={selectedDate}
                    onClose={() => setIsDayDetailModalOpen(false)}
                />
            )}
        </div>
    );
};

export default CalendarView;