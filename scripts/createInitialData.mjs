#!/usr/bin/env node

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Check if config is properly loaded
if (!firebaseConfig.apiKey) {
  console.error('❌ Firebase設定が見つかりません。.env.localファイルを確認してください。');
  console.log('\n📝 .env.localファイルに以下の形式で設定を追加してください：');
  console.log('VITE_FIREBASE_API_KEY=your-api-key');
  console.log('VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain');
  console.log('VITE_FIREBASE_PROJECT_ID=your-project-id');
  console.log('VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket');
  console.log('VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id');
  console.log('VITE_FIREBASE_APP_ID=your-app-id');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Test accounts data
const testAccounts = [
  {
    email: 'admin@example.com',
    password: 'admin123456',
    name: '管理者太郎',
    role: 'admin',
    displayOrder: 0
  },
  {
    email: 'user1@example.com',
    password: 'user123456',
    name: '田中花子',
    role: 'user',
    displayOrder: 1
  },
  {
    email: 'user2@example.com',
    password: 'user123456',
    name: '佐藤次郎',
    role: 'user',
    displayOrder: 2
  },
  {
    email: 'user3@example.com',
    password: 'user123456',
    name: '鈴木さくら',
    role: 'user',
    displayOrder: 3
  }
];

async function createUser(userData) {
  try {
    console.log(`\n👤 ${userData.name} (${userData.email}) を作成中...`);
    
    // Create authentication user
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      userData.email,
      userData.password
    );
    
    const user = userCredential.user;
    
    // Update display name
    await updateProfile(user, {
      displayName: userData.name
    });
    
    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      id: user.uid,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    // Create user profile (public data)
    await setDoc(doc(db, 'userProfiles', user.uid), {
      name: userData.name,
      displayOrder: userData.displayOrder,
      createdAt: serverTimestamp()
    });
    
    console.log(`✅ ${userData.name} を作成しました`);
    console.log(`   📧 メール: ${userData.email}`);
    console.log(`   🔑 パスワード: ${userData.password}`);
    console.log(`   👤 役割: ${userData.role === 'admin' ? '管理者' : 'ユーザー'}`);
    
    return user;
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log(`⚠️  ${userData.email} は既に存在します`);
    } else {
      console.error(`❌ エラー:`, error.message);
    }
    return null;
  }
}

async function createSampleShifts(users) {
  console.log('\n📅 サンプルシフトを作成中...');
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  const shifts = [
    {
      userId: users[1]?.uid, // user1
      userName: '田中花子',
      date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-10`,
      startTime: '09:00',
      endTime: '17:00',
      status: 'APPROVED'
    },
    {
      userId: users[2]?.uid, // user2
      userName: '佐藤次郎',
      date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-10`,
      startTime: '13:00',
      endTime: '21:00',
      status: 'APPROVED'
    },
    {
      userId: users[1]?.uid, // user1
      userName: '田中花子',
      date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-15`,
      startTime: '10:00',
      endTime: '18:00',
      status: 'PENDING'
    },
    {
      userId: users[3]?.uid, // user3
      userName: '鈴木さくら',
      date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-20`,
      startTime: '09:00',
      endTime: '15:00',
      status: 'PENDING'
    }
  ];
  
  for (const shift of shifts) {
    if (!shift.userId) continue;
    
    try {
      await setDoc(doc(db, 'shifts', `shift_${Date.now()}_${Math.random()}`), {
        ...shift,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`✅ ${shift.userName}のシフト (${shift.date}) を作成しました`);
    } catch (error) {
      console.error(`❌ シフト作成エラー:`, error.message);
    }
  }
}

async function createSamplePosts(users) {
  console.log('\n💬 サンプル投稿を作成中...');
  
  const posts = [
    {
      authorId: users[0]?.uid, // admin
      authorName: '管理者太郎',
      title: '新システムへようこそ！',
      content: 'Shift Scheduler Proへようこそ。このシステムでシフト管理がより簡単になります。',
    },
    {
      authorId: users[1]?.uid, // user1
      authorName: '田中花子',
      title: '来月のシフト希望について',
      content: '来月は研修があるため、月末の3日間はシフトに入れません。よろしくお願いします。',
    }
  ];
  
  for (const post of posts) {
    if (!post.authorId) continue;
    
    try {
      await setDoc(doc(db, 'posts', `post_${Date.now()}_${Math.random()}`), {
        ...post,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`✅ "${post.title}" を作成しました`);
    } catch (error) {
      console.error(`❌ 投稿作成エラー:`, error.message);
    }
  }
}

async function main() {
  console.log('🚀 Shift Scheduler Pro - 初期データ作成スクリプト');
  console.log('=' .repeat(50));
  
  const createdUsers = [];
  
  // Create test users
  for (const account of testAccounts) {
    const user = await createUser(account);
    createdUsers.push(user);
  }
  
  // Create sample data if users were created successfully
  if (createdUsers.filter(u => u !== null).length > 0) {
    await createSampleShifts(createdUsers);
    await createSamplePosts(createdUsers);
  }
  
  console.log('\n' + '=' .repeat(50));
  console.log('✨ 初期データの作成が完了しました！');
  console.log('\n📝 ログイン情報:');
  console.log('----------------------------------------');
  console.log('管理者: admin@example.com / admin123456');
  console.log('ユーザー1: user1@example.com / user123456');
  console.log('ユーザー2: user2@example.com / user123456');
  console.log('ユーザー3: user3@example.com / user123456');
  console.log('----------------------------------------');
  console.log('\n🎉 npm run dev でアプリを起動してください');
  
  process.exit(0);
}

// Run the script
main().catch((error) => {
  console.error('❌ スクリプトエラー:', error);
  process.exit(1);
});