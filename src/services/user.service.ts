import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

export class UserService {
  /**
   * Get all users (employees only, no admins)
   */
  static async getAllUsers(): Promise<User[]> {
    try {
      const q = query(
        collection(db, 'users'),
        orderBy('name')
      );

      const snapshot = await getDocs(q);
      const users: User[] = [];

      for (const doc of snapshot.docs) {
        const data = doc.data();
        // Filter out admins from employee list
        if (data.role !== 'admin') {
          users.push({
            id: doc.id,
            email: data.email,
            name: data.name,
            role: data.role
          });
        }
      }

      // Sort by display order if exists in userProfiles
      const profilesSnapshot = await getDocs(collection(db, 'userProfiles'));
      const orderMap = new Map<string, number>();
      
      profilesSnapshot.docs.forEach(doc => {
        orderMap.set(doc.id, doc.data().displayOrder || 999);
      });

      return users.sort((a, b) => {
        const orderA = orderMap.get(a.id) || 999;
        const orderB = orderMap.get(b.id) || 999;
        return orderA - orderB;
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error('ユーザー一覧の取得に失敗しました');
    }
  }

  /**
   * Update user display order
   */
  static async updateUserOrder(userId: string, displayOrder: number): Promise<void> {
    try {
      const profileRef = doc(db, 'userProfiles', userId);
      await updateDoc(profileRef, { displayOrder });
    } catch (error) {
      console.error('Error updating user order:', error);
      throw new Error('表示順の更新に失敗しました');
    }
  }

  /**
   * Bulk update user display orders
   */
  static async bulkUpdateUserOrder(userOrders: { userId: string; order: number }[]): Promise<void> {
    try {
      const promises = userOrders.map(({ userId, order }) => 
        this.updateUserOrder(userId, order)
      );
      await Promise.all(promises);
    } catch (error) {
      console.error('Error bulk updating user orders:', error);
      throw new Error('表示順の一括更新に失敗しました');
    }
  }

  /**
   * Subscribe to users changes (real-time updates)
   */
  static subscribeToUsers(callback: (users: User[]) => void): Unsubscribe {
    const q = query(
      collection(db, 'users'),
      orderBy('name')
    );

    return onSnapshot(q, async (snapshot) => {
      const users: User[] = [];

      for (const doc of snapshot.docs) {
        const data = doc.data();
        // Filter out admins from employee list
        if (data.role !== 'admin') {
          users.push({
            id: doc.id,
            email: data.email,
            name: data.name,
            role: data.role
          });
        }
      }

      // Sort by display order
      const profilesSnapshot = await getDocs(collection(db, 'userProfiles'));
      const orderMap = new Map<string, number>();
      
      profilesSnapshot.docs.forEach(doc => {
        orderMap.set(doc.id, doc.data().displayOrder || 999);
      });

      const sortedUsers = users.sort((a, b) => {
        const orderA = orderMap.get(a.id) || 999;
        const orderB = orderMap.get(b.id) || 999;
        return orderA - orderB;
      });

      callback(sortedUsers);
    }, (error) => {
      console.error('Error in users subscription:', error);
    });
  }
}