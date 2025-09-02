// This file defines the data structures for the backend.
// In a real-world scenario, this might be shared with the frontend,
// or the frontend might have its own slightly different types.

export enum ShiftStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface Shift {
  id: number;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: ShiftStatus;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface Post {
  id: number;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  createdAt: string; // ISO String
  replies: Reply[];
}

export interface Reply {
  id: number;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string; // ISO String
}

export type View = 'home' | 'calendar' | 'board' | 'matrix';
