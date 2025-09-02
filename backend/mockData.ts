import { User, Shift, ShiftStatus, Post } from './types';

// This file simulates a database.
// In a real application, this data would be in a SQL or NoSQL database.

export let MOCK_USERS: User[] = [
  { id: 'user001', name: '田中 太郎', email: 'taro.tanaka@example.com', role: 'user' },
  { id: 'user002', name: '山田 花子', email: 'hanako.yamada@example.com', role: 'user' },
  { id: 'user003', name: '佐藤 次郎', email: 'jiro.sato@example.com', role: 'user' },
  { id: 'user004', name: '伊藤 さくら', email: 'sakura.ito@example.com', role: 'user' },
  { id: 'admin001', name: '鈴木 一郎 (Admin)', email: 'ichiro.suzuki@example.com', role: 'admin' },
];

export let MOCK_SHIFTS: Shift[] = [
  { id: 1, userId: 'user001', userName: '田中 太郎', date: '2025-10-05', startTime: '09:00', endTime: '17:00', status: ShiftStatus.APPROVED },
  { id: 2, userId: 'user002', userName: '山田 花子', date: '2025-10-05', startTime: '13:00', endTime: '22:00', status: ShiftStatus.APPROVED },
  { id: 3, userId: 'admin001', userName: '鈴木 一郎 (Admin)', date: '2025-10-06', startTime: '10:00', endTime: '18:00', status: ShiftStatus.APPROVED },
  { id: 4, userId: 'user001', userName: '田中 太郎', date: '2025-10-12', startTime: '09:00', endTime: '17:00', status: ShiftStatus.REJECTED },
  { id: 5, userId: 'user002', userName: '山田 花子', date: '2025-10-19', startTime: '13:00', endTime: '22:00', status: ShiftStatus.APPROVED },
  { id: 6, userId: 'user001', userName: '田中 太郎', date: '2025-11-02', startTime: '10:00', endTime: '16:00', status: ShiftStatus.PENDING },
  { id: 7, userId: 'user003', userName: '佐藤 次郎', date: '2025-10-05', startTime: '09:00', endTime: '13:00', status: ShiftStatus.PENDING },
  { id: 8, userId: 'user004', userName: '伊藤 さくら', date: '2025-10-06', startTime: '18:00', endTime: '22:00', status: ShiftStatus.APPROVED },
];

export let MOCK_POSTS: Post[] = [
    { id: 1, authorId: 'admin001', authorName: '鈴木 一郎 (Admin)', title: '新しいシフトスケジューラへようこそ！', content: '来月のシフト希望は20日までに提出してください。', createdAt: '2025-09-28T10:00:00Z', replies: [
        {id: 1, authorId: 'user001', authorName: '田中 太郎', content: '了解しました、ありがとうございます！', createdAt: '2025-09-28T11:30:00Z'}
    ] },
    { id: 2, authorId: 'user002', authorName: '山田 花子', title: '10月19日のシフト交換希望', content: 'チームの皆さん、10月19日に予定があります。どなたか私の13:00-22:00のシフトを代わっていただけませんか？', createdAt: '2025-10-01T14:00:00Z', replies: [] }
]
