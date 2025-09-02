#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import readline from 'readline';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// Colors
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  title: (msg) => console.log(`\n${colors.cyan}${'='.repeat(50)}\n🔥 ${msg}\n${'='.repeat(50)}${colors.reset}\n`)
};

// Execute command
const exec = (cmd, silent = false) => {
  try {
    const output = execSync(cmd, { encoding: 'utf8', stdio: silent ? 'pipe' : 'inherit' });
    return output;
  } catch (error) {
    if (!silent) {
      log.error(`Command failed: ${cmd}`);
    }
    return null;
  }
};

// Main setup
async function main() {
  log.title('Firebase 完全自動セットアップ');

  // Check Firebase CLI
  log.info('Firebase CLIを確認中...');
  const firebaseVersion = exec('firebase --version', true);
  if (!firebaseVersion) {
    log.error('Firebase CLIがインストールされていません');
    log.info('インストールコマンド: npm install -g firebase-tools');
    process.exit(1);
  }
  log.success(`Firebase CLI: ${firebaseVersion.trim()}`);

  // Check login
  log.info('ログイン状態を確認中...');
  const loginStatus = exec('firebase login:list', true);
  if (!loginStatus || !loginStatus.includes('@')) {
    log.warn('Firebaseにログインしてください');
    exec('firebase login');
  }
  log.success('Firebaseにログイン済み');

  // Create demo project config
  log.title('デモプロジェクトの設定');
  
  log.info('デモモードでセットアップを行います');
  log.warn('注意: 実際のFirebaseプロジェクトを使用する場合は、以下の手順に従ってください:');
  console.log(`
  1. ${colors.cyan}Firebaseコンソール${colors.reset} (https://console.firebase.google.com) にアクセス
  2. 新規プロジェクトを作成
  3. Authentication > メール/パスワードを有効化
  4. Firestore Database > データベースを作成（asia-northeast1）
  5. プロジェクトの設定 > Webアプリを追加
  `);

  const useRealProject = await question('\n実際のFirebaseプロジェクトを使用しますか？ (y/N): ');
  
  if (useRealProject.toLowerCase() === 'y') {
    // Real project setup
    log.title('実プロジェクトの設定');
    
    // List projects
    log.info('利用可能なプロジェクト:');
    exec('firebase projects:list');
    
    const projectId = await question('\nプロジェクトIDを入力: ');
    if (!projectId) {
      log.error('プロジェクトIDが必要です');
      process.exit(1);
    }

    // Use project
    log.info(`プロジェクト ${projectId} を設定中...`);
    const useResult = exec(`firebase use ${projectId}`, true);
    if (!useResult) {
      log.error('プロジェクトの設定に失敗しました');
      process.exit(1);
    }
    log.success('プロジェクト設定完了');

    // Deploy rules
    log.info('セキュリティルールをデプロイ中...');
    exec('firebase deploy --only firestore:rules', true);
    log.success('セキュリティルールデプロイ完了');

    // Deploy indexes
    log.info('インデックスをデプロイ中...');
    exec('firebase deploy --only firestore:indexes', true);
    log.success('インデックスデプロイ完了');

    // Get Firebase config
    log.title('Firebase設定の取得');
    console.log(`
  ${colors.yellow}Firebaseコンソールから設定を取得してください:${colors.reset}
  1. プロジェクトの設定 > 全般
  2. マイアプリ > SDK設定とコンフィギュレーション
  3. 以下の値をコピー
    `);

    const apiKey = await question('API Key: ');
    const authDomain = await question('Auth Domain: ');
    const storageBucket = await question('Storage Bucket: ');
    const messagingSenderId = await question('Messaging Sender ID: ');
    const appId = await question('App ID: ');

    // Create .env.local
    const envContent = `VITE_FIREBASE_API_KEY=${apiKey}
VITE_FIREBASE_AUTH_DOMAIN=${authDomain}
VITE_FIREBASE_PROJECT_ID=${projectId}
VITE_FIREBASE_STORAGE_BUCKET=${storageBucket}
VITE_FIREBASE_MESSAGING_SENDER_ID=${messagingSenderId}
VITE_FIREBASE_APP_ID=${appId}`;

    fs.writeFileSync('.env.local', envContent);
    log.success('.env.localファイルを作成しました');

  } else {
    // Demo mode setup
    log.title('デモモードセットアップ');
    
    log.info('デモ用のローカル設定を作成します');
    log.warn('注意: これはローカル開発専用です。実際のFirebase機能は使用できません。');

    // Create demo .env.local
    const demoEnv = `# Demo Configuration (Local Development Only)
VITE_FIREBASE_API_KEY=demo-api-key-12345
VITE_FIREBASE_AUTH_DOMAIN=demo-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-shift-scheduler
VITE_FIREBASE_STORAGE_BUCKET=demo-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456`;

    fs.writeFileSync('.env.local', demoEnv);
    log.success('デモ用.env.localファイルを作成しました');

    // Update .firebaserc for demo
    const firebaserc = {
      projects: {
        default: "demo-shift-scheduler"
      }
    };
    fs.writeFileSync('.firebaserc', JSON.stringify(firebaserc, null, 2));
    log.success('デモ用Firebaseプロジェクト設定を作成しました');
  }

  // Install dependencies
  log.title('依存関係のインストール');
  log.info('npm packagesをインストール中...');
  exec('npm install');
  log.success('依存関係のインストール完了');

  // Install functions dependencies
  if (fs.existsSync('functions/package.json')) {
    log.info('Cloud Functions依存関係をインストール中...');
    exec('cd functions && npm install');
    log.success('Functions依存関係のインストール完了');
  }

  // Check configuration
  log.title('設定の確認');
  exec('node scripts/checkFirebaseConfig.mjs', true);

  // Create initial data (only for real projects)
  if (useRealProject.toLowerCase() === 'y') {
    const createData = await question('\nテストデータを作成しますか？ (Y/n): ');
    if (createData.toLowerCase() !== 'n') {
      log.title('初期データの作成');
      exec('node scripts/createInitialData.mjs');
    }
  }

  // Complete
  log.title('🎉 セットアップ完了！');
  
  console.log(`
${colors.green}セットアップが完了しました！${colors.reset}

${colors.cyan}📋 次のステップ:${colors.reset}
1. アプリケーションを起動: ${colors.yellow}npm run dev${colors.reset}
2. ブラウザで開く: ${colors.yellow}http://localhost:5173${colors.reset}

${colors.cyan}🔑 テストアカウント:${colors.reset}
管理者: admin@example.com / admin123456
ユーザー: user1@example.com / user123456

${colors.cyan}📚 その他のコマンド:${colors.reset}
- エミュレーター起動: ${colors.yellow}npm run firebase:emulators${colors.reset}
- 本番デプロイ: ${colors.yellow}npm run firebase:deploy${colors.reset}
- 設定確認: ${colors.yellow}npm run check-config${colors.reset}
`);

  rl.close();
  process.exit(0);
}

// Error handler
process.on('unhandledRejection', (error) => {
  log.error(`エラーが発生しました: ${error.message}`);
  rl.close();
  process.exit(1);
});

// Run
main().catch((error) => {
  log.error(`セットアップ失敗: ${error.message}`);
  rl.close();
  process.exit(1);
});