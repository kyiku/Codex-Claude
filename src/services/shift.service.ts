import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
  writeBatch,
  startAt,
  endAt
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Shift, ShiftStatus, User } from '../types';

export class ShiftService {
  private static readonly COLLECTION = 'shifts';

  /**
   * Create a new shift
   */
  static async createShift(
    shiftData: Omit<Shift, 'id' | 'userName'>,
    user: User
  ): Promise<Shift> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION), {
        ...shiftData,
        userName: user.name,
        status: ShiftStatus.PENDING,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return {
        ...shiftData,
        id: parseInt(docRef.id), // Firestore uses string IDs, but we'll handle conversion
        userName: user.name
      };
    } catch (error) {
      console.error('Error creating shift:', error);
      throw new Error('シフトの作成に失敗しました');
    }
  }

  /**
   * Update shift (admin only)
   */
  static async updateShift(
    shiftId: string,
    updates: Partial<Shift>
  ): Promise<void> {
    try {
      const shiftRef = doc(db, this.COLLECTION, shiftId);
      await updateDoc(shiftRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating shift:', error);
      throw new Error('シフトの更新に失敗しました');
    }
  }

  /**
   * Update shift status
   */
  static async updateShiftStatus(
    shiftId: string,
    status: ShiftStatus
  ): Promise<void> {
    try {
      await this.updateShift(shiftId, { status });
    } catch (error) {
      console.error('Error updating shift status:', error);
      throw new Error('ステータスの更新に失敗しました');
    }
  }

  /**
   * Bulk update shift status (admin only)
   */
  static async bulkUpdateShiftStatus(
    shiftIds: string[],
    status: ShiftStatus
  ): Promise<void> {
    try {
      const batch = writeBatch(db);
      
      shiftIds.forEach(id => {
        const shiftRef = doc(db, this.COLLECTION, id);
        batch.update(shiftRef, { 
          status,
          updatedAt: serverTimestamp()
        });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error bulk updating shifts:', error);
      throw new Error('一括更新に失敗しました');
    }
  }

  /**
   * Delete shift
   */
  static async deleteShift(shiftId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.COLLECTION, shiftId));
    } catch (error) {
      console.error('Error deleting shift:', error);
      throw new Error('シフトの削除に失敗しました');
    }
  }

  /**
   * Get shifts by month for a specific user
   */
  static async getUserShiftsByMonth(
    userId: string,
    yearMonth: string
  ): Promise<Shift[]> {
    try {
      const startDate = `${yearMonth}-01`;
      const endDate = `${yearMonth}-31`;

      const q = query(
        collection(db, this.COLLECTION),
        where('userId', '==', userId),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date'),
        orderBy('startTime')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => this.docToShift(doc));
    } catch (error) {
      console.error('Error fetching user shifts:', error);
      throw new Error('シフトの取得に失敗しました');
    }
  }

  /**
   * Get all shifts by month (admin only)
   */
  static async getAllShiftsByMonth(yearMonth: string): Promise<Shift[]> {
    try {
      const startDate = `${yearMonth}-01`;
      const endDate = `${yearMonth}-31`;

      const q = query(
        collection(db, this.COLLECTION),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date'),
        orderBy('startTime')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => this.docToShift(doc));
    } catch (error) {
      console.error('Error fetching all shifts:', error);
      throw new Error('シフトの取得に失敗しました');
    }
  }

  /**
   * Get shifts for a specific date
   */
  static async getShiftsForDate(date: string): Promise<Shift[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        where('date', '==', date),
        where('status', '==', ShiftStatus.APPROVED),
        orderBy('startTime')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => this.docToShift(doc));
    } catch (error) {
      console.error('Error fetching shifts for date:', error);
      throw new Error('シフトの取得に失敗しました');
    }
  }

  /**
   * Subscribe to shifts changes (real-time updates)
   */
  static subscribeToShiftsByMonth(
    yearMonth: string,
    userId: string | null,
    callback: (shifts: Shift[]) => void
  ): Unsubscribe {
    const startDate = `${yearMonth}-01`;
    const endDate = `${yearMonth}-31`;

    let q;
    if (userId) {
      // User specific shifts
      q = query(
        collection(db, this.COLLECTION),
        where('userId', '==', userId),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date'),
        orderBy('startTime')
      );
    } else {
      // All shifts (admin)
      q = query(
        collection(db, this.COLLECTION),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date'),
        orderBy('startTime')
      );
    }

    return onSnapshot(q, (snapshot) => {
      const shifts = snapshot.docs.map(doc => this.docToShift(doc));
      callback(shifts);
    }, (error) => {
      console.error('Error in shift subscription:', error);
    });
  }

  /**
   * Convert Firestore document to Shift object
   */
  private static docToShift(doc: any): Shift {
    const data = doc.data();
    return {
      id: parseInt(doc.id) || Date.now(), // Handle string to number conversion
      userId: data.userId,
      userName: data.userName,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      status: data.status
    };
  }

  /**
   * Admin: Upsert shift (create or update)
   */
  static async upsertShift(
    shiftData: Partial<Shift> & {
      userId: string;
      date: string;
      startTime: string;
      endTime: string;
      status: ShiftStatus;
    }
  ): Promise<Shift> {
    try {
      if (shiftData.id) {
        // Update existing
        await this.updateShift(shiftData.id.toString(), shiftData);
        return shiftData as Shift;
      } else {
        // Create new
        const user = { id: shiftData.userId, name: '', email: '', role: 'user' as const };
        // Fetch user name from userProfiles
        const userProfileDoc = await getDoc(doc(db, 'userProfiles', shiftData.userId));
        if (userProfileDoc.exists()) {
          user.name = userProfileDoc.data().name;
        }
        
        return await this.createShift(
          {
            userId: shiftData.userId,
            date: shiftData.date,
            startTime: shiftData.startTime,
            endTime: shiftData.endTime,
            status: shiftData.status
          },
          user
        );
      }
    } catch (error) {
      console.error('Error upserting shift:', error);
      throw new Error('シフトの保存に失敗しました');
    }
  }
}