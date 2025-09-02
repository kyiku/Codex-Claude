import { User, Shift, ShiftStatus, Post } from '../types';
import { mockApi } from '../backend/mockApi'; // Import from the mock backend

// This file acts as the API client for the frontend.
// It simulates network delay. When moving to a real backend,
// only this file needs to be changed to make actual `fetch` calls.

const simulateDelay = <T,>(data: T): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), 500));
}

// --- API FUNCTIONS ---

export const api = {
    login: (email: string): Promise<User | undefined> => {
        const user = mockApi.findUserByEmail(email);
        return simulateDelay(user);
    },
    getAllUsers: (): Promise<User[]> => {
        const employees = mockApi.findAllUsers();
        return simulateDelay(employees);
    },
    /**
     * Fetches shifts for the currently logged-in user only.
     * Used for personal views like the main calendar.
     */
    getShifts: (month: string, user: User): Promise<{ shifts: Shift[] }> => {
        const allMonthShifts = mockApi.getShiftsByMonth(month);
        // For ALL users, including admins, only return their own shifts for personal views.
        const userShifts = allMonthShifts.filter(s => s.userId === user.id);
        return simulateDelay({ shifts: userShifts });
    },
    /**
     * Fetches all shifts for a given month. Admin-only.
     * Used for management views like the matrix and admin dashboard.
     */
    getAllShifts: (month: string): Promise<{ shifts: Shift[] }> => {
        const allMonthShifts = mockApi.getShiftsByMonth(month);
        return simulateDelay({ shifts: allMonthShifts });
    },
    getShiftsForDay: (date: string): Promise<Shift[]> => {
        const dayShifts = mockApi.getShiftsByDate(date);
        return simulateDelay(dayShifts);
    },
    submitShift: (shiftData: Omit<Shift, 'id' | 'userName' | 'status'>, user: User): Promise<Shift> => {
        const newShift = mockApi.createShift(shiftData, user);
        return simulateDelay(newShift);
    },
    adminUpsertShift: (shiftData: Partial<Shift> & { userId: string; date: string; startTime: string; endTime: string; status: ShiftStatus }): Promise<Shift> => {
        const upsertedShift = mockApi.upsertShift(shiftData);
        return simulateDelay(upsertedShift);
    },
    updateShiftStatus: (shiftId: number, status: ShiftStatus): Promise<Shift | undefined> => {
        const updatedShift = mockApi.updateShiftStatus(shiftId, status);
        return simulateDelay(updatedShift);
    },
    bulkUpdateShiftStatus: (shiftIds: number[], status: ShiftStatus): Promise<{ success: boolean }> => {
        const result = mockApi.bulkUpdateShiftStatus(shiftIds, status);
        return simulateDelay(result);
    },
    deleteShift: (shiftId: number): Promise<{ success: boolean }> => {
        const result = mockApi.deleteShiftById(shiftId);
        return simulateDelay(result);
    },
    getPosts: (): Promise<Post[]> => {
        const posts = mockApi.getAllPosts();
        return simulateDelay(posts);
    },
    createPost: (postData: {title: string; content: string;}, user: User): Promise<Post> => {
        const newPost = mockApi.createPost(postData, user);
        return simulateDelay(newPost);
    }
};