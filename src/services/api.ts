import { User, Shift, ShiftStatus, Post } from '../types';
import { ShiftService } from './shift.service';
import { PostService } from './post.service';
import { UserService } from './user.service';
import { AuthService } from './auth.service';

/**
 * API wrapper to maintain compatibility with existing components
 * This acts as a facade layer over Firebase services
 */
export const api = {
  /**
   * Authentication
   */
  login: async (email: string, password: string): Promise<User | undefined> => {
    try {
      const user = await AuthService.signIn(email, password);
      return user;
    } catch (error) {
      console.error('Login error:', error);
      return undefined;
    }
  },

  /**
   * Get all users (employees)
   */
  getAllUsers: async (): Promise<User[]> => {
    return UserService.getAllUsers();
  },

  /**
   * Get shifts for current user
   */
  getShifts: async (month: string, user: User): Promise<{ shifts: Shift[] }> => {
    const shifts = await ShiftService.getUserShiftsByMonth(user.id, month);
    return { shifts };
  },

  /**
   * Get all shifts (admin only)
   */
  getAllShifts: async (month: string): Promise<{ shifts: Shift[] }> => {
    const shifts = await ShiftService.getAllShiftsByMonth(month);
    return { shifts };
  },

  /**
   * Get shifts for a specific day
   */
  getShiftsForDay: async (date: string): Promise<Shift[]> => {
    return ShiftService.getShiftsForDate(date);
  },

  /**
   * Submit a new shift
   */
  submitShift: async (
    shiftData: Omit<Shift, 'id' | 'userName' | 'status'>,
    user: User
  ): Promise<Shift> => {
    return ShiftService.createShift(shiftData, user);
  },

  /**
   * Admin: Create or update shift
   */
  adminUpsertShift: async (
    shiftData: Partial<Shift> & {
      userId: string;
      date: string;
      startTime: string;
      endTime: string;
      status: ShiftStatus;
    }
  ): Promise<Shift> => {
    return ShiftService.upsertShift(shiftData);
  },

  /**
   * Update shift status
   */
  updateShiftStatus: async (shiftId: number, status: ShiftStatus): Promise<Shift | undefined> => {
    await ShiftService.updateShiftStatus(shiftId.toString(), status);
    // Return a dummy shift for compatibility
    return {
      id: shiftId,
      userId: '',
      userName: '',
      date: '',
      startTime: '',
      endTime: '',
      status
    };
  },

  /**
   * Bulk update shift status
   */
  bulkUpdateShiftStatus: async (
    shiftIds: number[],
    status: ShiftStatus
  ): Promise<{ success: boolean }> => {
    try {
      await ShiftService.bulkUpdateShiftStatus(
        shiftIds.map(id => id.toString()),
        status
      );
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },

  /**
   * Delete shift
   */
  deleteShift: async (shiftId: number): Promise<{ success: boolean }> => {
    try {
      await ShiftService.deleteShift(shiftId.toString());
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },

  /**
   * Get all posts
   */
  getPosts: async (): Promise<Post[]> => {
    return PostService.getAllPosts();
  },

  /**
   * Create new post
   */
  createPost: async (
    postData: { title: string; content: string },
    user: User
  ): Promise<Post> => {
    return PostService.createPost(postData, user);
  }
};