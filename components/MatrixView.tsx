import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { Shift, ShiftStatus, User } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { UserContext } from '../contexts/UserContext';
import { api } from '../services/api';
import { ChevronLeftIcon, ChevronRightIcon, CheckBadgeIcon } from './Icons';
import AdminShiftModal from './AdminShiftModal';

type ModalData = {
    user: User;
    date: Date;
    shift?: Shift;
}

const MatrixView: React.FC = () => {
    const { user: currentUser } = useContext(AuthContext);
    const { users, setUsers } = useContext(UserContext);
    const [currentDate, setCurrentDate] = useState(new Date('2025-10-01'));
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState<ModalData | null>(null);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const monthString = useMemo(() => {
        return `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
    }, [currentDate]);

    const fetchData = useCallback(async () => {
        if (!currentUser || currentUser.role !== 'admin') return;
        setIsLoading(true);
        try {
            const shiftsResponse = await api.getAllShifts(monthString);
            setShifts(shiftsResponse.shifts);
        } catch (error) {
            console.error("Failed to fetch matrix data:", error);
        } finally {
            setIsLoading(false);
        }
    }, [monthString, currentUser]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const visibleShifts = useMemo(() => shifts.filter(s => s.status !== ShiftStatus.REJECTED), [shifts]);

    const handleBulkApprove = async (date: Date) => {
        const dateString = date.toISOString().split('T')[0];
        const pendingShiftsForDay = shifts.filter(s => s.date === dateString && s.status === ShiftStatus.PENDING);
        if (pendingShiftsForDay.length === 0) return;

        if (window.confirm(`${date.toLocaleDateString('ja-JP')}の申請中シフト${pendingShiftsForDay.length}件をすべて承認しますか？`)) {
            const shiftIds = pendingShiftsForDay.map(s => s.id);
            await api.bulkUpdateShiftStatus(shiftIds, ShiftStatus.APPROVED);
            fetchData();
        }
    };
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === dropIndex) {
            setDraggedIndex(null);
            return;
        }

        const newUsers = [...users];
        const [draggedUser] = newUsers.splice(draggedIndex, 1);
        newUsers.splice(dropIndex, 0, draggedUser);
        
        setUsers(newUsers); // Update global context
        setDraggedIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
    };

    const openModal = (user: User, date: Date, shift?: Shift) => {
        setModalData({ user, date, shift });
        setIsModalOpen(true);
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const getStatusClasses = (status: ShiftStatus) => {
        switch (status) {
            case ShiftStatus.APPROVED: return 'bg-status_approved/80 hover:bg-status_approved text-white';
            case ShiftStatus.PENDING: return 'bg-status_pending/80 hover:bg-status_pending text-white';
            case ShiftStatus.REJECTED: return 'bg-status_rejected/80 hover:bg-status_rejected text-white';
            default: return 'bg-slate-100';
        }
    };
    
    if (isLoading) {
        return <div className="text-center p-8">シフトデータを読み込んでいます...</div>;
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
                 <p className="text-sm text-slate-500">セルをクリックしてシフトを作成・編集します。</p>
            </div>
            
            <div className="overflow-x-auto">
                <div className="grid gap-px bg-slate-200" style={{ gridTemplateColumns: `minmax(150px, 1fr) repeat(${daysInMonth}, minmax(120px, 1fr))`}}>
                    {/* Header */}
                    <div className="sticky left-0 bg-slate-100 p-2 z-10 font-semibold text-slate-700 text-center">従業員</div>
                    {calendarDays.map(day => {
                        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                        const dateString = date.toISOString().split('T')[0];
                        const hasPending = shifts.some(s => s.date === dateString && s.status === ShiftStatus.PENDING);
                        return (
                            <div key={day} className="bg-slate-50 p-2 text-center font-semibold text-sm text-slate-600 flex items-center justify-center space-x-2">
                                <span>{day}</span>
                                {hasPending && (
                                    <button
                                        onClick={() => handleBulkApprove(date)}
                                        className="text-primary hover:text-primary-dark transition-colors"
                                        title={`${date.toLocaleDateString('ja-JP')}の申請を一括承認`}
                                    >
                                        <CheckBadgeIcon className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        )
                    })}

                    {/* Body */}
                    {users.map((user, index) => (
                        <React.Fragment key={user.id}>
                            <div
                                draggable
                                onDragStart={(e) => handleDragStart(e, index)}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, index)}
                                onDragEnd={handleDragEnd}
                                className={`sticky left-0 bg-white p-2 z-10 font-medium text-slate-800 text-sm border-b border-slate-200 cursor-move transition-opacity ${draggedIndex === index ? 'opacity-50' : 'opacity-100'}`}
                            >
                                {user.name}
                            </div>
                            {calendarDays.map(day => {
                                const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                                const dateString = date.toISOString().split('T')[0];
                                const shift = visibleShifts.find(s => s.userId === user.id && s.date === dateString);
                                
                                return (
                                    <div 
                                        key={`${user.id}-${day}`}
                                        onDragOver={handleDragOver}
                                        onDrop={(e) => handleDrop(e, index)}
                                        className={`p-2 min-h-[60px] cursor-pointer transition-colors border-b border-slate-200 ${shift ? getStatusClasses(shift.status) : 'hover:bg-sky-50'}`}
                                        onClick={() => openModal(user, date, shift)}
                                    >
                                        {shift ? (
                                            <div className="text-xs text-center">
                                                <p className="font-bold">{shift.startTime} - {shift.endTime}</p>
                                                <p className="uppercase mt-1">{shift.status}</p>
                                            </div>
                                        ) : (
                                            <div className="w-full h-full"></div>
                                        )}
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
            
            {isModalOpen && modalData && (
                <AdminShiftModal
                    user={modalData.user}
                    date={modalData.date}
                    shift={modalData.shift}
                    onClose={() => setIsModalOpen(false)}
                    onSave={() => {
                        setIsModalOpen(false);
                        fetchData();
                    }}
                />
            )}
        </div>
    );
};

export default MatrixView;
