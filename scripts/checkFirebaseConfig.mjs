#!/usr/bin/env node

import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
config({ path: '.env.local' });

console.log('🔍 Firebase設定チェックツール');
console.log('=' .repeat(50));

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.localファイルが見つかりません');
  console.log('\n📝 .env.localファイルを作成してください:');
  console.log('cp .env.example .env.local');
  console.log('\nそして、Firebaseコンソールから取得した値を設定してください。');
  process.exit(1);
}

console.log('✅ .env.localファイルが見つかりました\n');

// Required environment variables
const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

let allPresent = true;
const missingVars = [];

console.log('📋 環境変数チェック:');
console.log('-' .repeat(50));

requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value && value !== `your-${varName.toLowerCase().replace(/_/g, '-')}`) {
    console.log(`✅ ${varName}: 設定済み`);
  } else {
    console.log(`❌ ${varName}: 未設定または無効`);
    missingVars.push(varName);
    allPresent = false;
  }
});

console.log('-' .repeat(50));

if (!allPresent) {
  console.log('\n⚠️  以下の環境変数を設定してください:\n');
  missingVars.forEach(varName => {
    console.log(`${varName}=<Firebaseコンソールから取得した値>`);
  });
  
  console.log('\n📖 設定方法:');
  console.log('1. Firebaseコンソール (https://console.firebase.google.com) を開く');
  console.log('2. プロジェクトを選択');
  console.log('3. プロジェクトの設定 > 全般 > マイアプリ');
  console.log('4. Firebase SDK snippetから設定値をコピー');
  console.log('5. .env.localファイルに貼り付け');
  
  process.exit(1);
}

console.log('\n✨ すべての環境変数が正しく設定されています！');

// Display project info
console.log('\n📊 プロジェクト情報:');
console.log('-' .repeat(50));
console.log(`プロジェクトID: ${process.env.VITE_FIREBASE_PROJECT_ID}`);
console.log(`認証ドメイン: ${process.env.VITE_FIREBASE_AUTH_DOMAIN}`);
console.log('-' .repeat(50));

console.log('\n🎉 Firebaseの設定が完了しています！');
console.log('\n次のステップ:');
console.log('1. Firebaseコンソールで Authentication を有効化');
console.log('2. Firebaseコンソールで Firestore Database を作成');
console.log('3. npm run init-data でテストデータを作成');
console.log('4. npm run dev でアプリを起動');

process.exit(0);