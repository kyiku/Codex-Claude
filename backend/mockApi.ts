import { MOCK_USERS, MOCK_SHIFTS, MOCK_POSTS } from './mockData';
import { User, Shift, ShiftStatus, Post } from './types';

// --- MOCK BACKEND LOGIC ---
// This file simulates the logic that would run on a real server with a database.
// It exposes a `mockApi` object that mirrors what a real API might offer.

export const mockApi = {
    findUserByEmail: (email: string): User | undefined => {
        return MOCK_USERS.find(u => u.email === email);
    },
    
    findAllUsers: (): User[] => {
        // Admins are not employees for shifts
        return MOCK_USERS.filter(u => u.role !== 'admin');
    },

    findUserById: (id: string): User | undefined => {
        return MOCK_USERS.find(u => u.id === id);
    },

    getShiftsByMonth: (month: string): Shift[] => {
        return MOCK_SHIFTS.filter(s => s.date.startsWith(month));
    },

    getShiftsByDate: (date: string): Shift[] => {
        return MOCK_SHIFTS.filter(s => s.date === date && s.status === ShiftStatus.APPROVED);
    },

    createShift: (shiftData: Omit<Shift, 'id' | 'userName' | 'status'>, user: User): Shift => {
        const newShift: Shift = {
            ...shiftData,
            id: Date.now(),
            userName: user.name,
            status: ShiftStatus.PENDING,
        };
        MOCK_SHIFTS.push(newShift);
        return newShift;
    },

    upsertShift: (shiftData: Partial<Shift> & { userId: string; date: string; startTime: string; endTime: string; status: ShiftStatus }): Shift => {
        if (shiftData.id) {
            // Update
            const index = MOCK_SHIFTS.findIndex(s => s.id === shiftData.id);
            if (index > -1) {
                MOCK_SHIFTS[index] = { ...MOCK_SHIFTS[index], ...shiftData };
                return MOCK_SHIFTS[index];
            }
        }
        // Create
        const user = mockApi.findUserById(shiftData.userId);
        if (!user) throw new Error("User not found");
        
        const newShift: Shift = {
            ...shiftData,
            id: Date.now(),
            userName: user.name,
        };
        MOCK_SHIFTS.push(newShift);
        return newShift;
    },

    updateShiftStatus: (shiftId: number, status: ShiftStatus): Shift | undefined => {
        const shift = MOCK_SHIFTS.find(s => s.id === shiftId);
        if (shift) {
            shift.status = status;
        }
        return shift;
    },
    
    bulkUpdateShiftStatus: (shiftIds: number[], status: ShiftStatus): { success: boolean } => {
        let updatedCount = 0;
        shiftIds.forEach(id => {
            const shift = MOCK_SHIFTS.find(s => s.id === id);
            if (shift) {
                shift.status = status;
                updatedCount++;
            }
        });
        return { success: updatedCount === shiftIds.length };
    },

    deleteShiftById: (shiftId: number): { success: boolean } => {
        const index = MOCK_SHIFTS.findIndex(s => s.id === shiftId);
        if (index > -1) {
            MOCK_SHIFTS.splice(index, 1);
            return { success: true };
        }
        return { success: false };
    },

    getAllPosts: (): Post[] => {
        return MOCK_POSTS;
    },
    
    createPost: (postData: {title: string; content: string;}, user: User): Post => {
        const newPost: Post = {
            id: Date.now(),
            authorId: user.id,
            authorName: user.name,
            title: postData.title,
            content: postData.content,
            createdAt: new Date().toISOString(),
            replies: [],
        };
        MOCK_POSTS.unshift(newPost);
        return newPost;
    }
};