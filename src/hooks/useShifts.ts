import { useState, useEffect } from 'react';
import { Shift } from '../types';
import { ShiftService } from '../services/shift.service';
import { useAuth } from '../contexts/FirebaseAuthContext';

export const useShifts = (yearMonth: string) => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !yearMonth) return;

    setLoading(true);
    setError(null);

    // Subscribe to real-time updates
    const unsubscribe = ShiftService.subscribeToShiftsByMonth(
      yearMonth,
      user.role === 'admin' ? null : user.id,
      (updatedShifts) => {
        setShifts(updatedShifts);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [yearMonth, user]);

  const createShift = async (shiftData: Omit<Shift, 'id' | 'userName' | 'status'>) => {
    if (!user) throw new Error('User not authenticated');
    return ShiftService.createShift(shiftData, user);
  };

  const updateShiftStatus = async (shiftId: number, status: Shift['status']) => {
    return ShiftService.updateShiftStatus(shiftId.toString(), status);
  };

  const deleteShift = async (shiftId: number) => {
    return ShiftService.deleteShift(shiftId.toString());
  };

  return {
    shifts,
    loading,
    error,
    createShift,
    updateShiftStatus,
    deleteShift
  };
};