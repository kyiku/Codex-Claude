# 🚀 Shift Scheduler Pro - セットアップガイド

## 1. Firebaseプロジェクトの作成

### Firebaseコンソールでプロジェクトを作成
1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 「プロジェクトを作成」をクリック
3. プロジェクト名: `shift-scheduler-pro` を入力
4. Google Analyticsは任意（オフでもOK）
5. プロジェクトの作成完了を待つ

## 2. Firebaseサービスの有効化

### Authentication（認証）の設定
1. Firebaseコンソール > Authentication > 始める
2. Sign-in method > メール/パスワード を有効化
3. 保存

### Firestore Database（データベース）の設定
1. Firebaseコンソール > Firestore Database > データベースの作成
2. 本番環境モードで開始
3. ロケーション: `asia-northeast1` (東京)を選択
4. 作成

### Firebase設定の取得
1. プロジェクトの設定（歯車アイコン）> プロジェクトの設定
2. 「ウェブアプリ」アイコンをクリック
3. アプリ名: `shift-scheduler-web` を入力
4. 「Firebase Hostingも設定」にチェック
5. アプリを登録
6. Firebase SDK設定をコピー

## 3. ローカル環境のセットアップ

### 環境変数ファイルの作成
`.env.local`ファイルを作成して、以下の内容を貼り付け（値は自分のプロジェクトの設定に置き換え）：

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=shift-scheduler-pro.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shift-scheduler-pro
VITE_FIREBASE_STORAGE_BUCKET=shift-scheduler-pro.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123...
```

### 依存関係のインストール
```bash
# メインプロジェクト
npm install

# Cloud Functions（オプション）
cd functions
npm install
cd ..
```

## 4. Firebaseプロジェクトの初期化

```bash
# プロジェクトIDを設定
firebase use shift-scheduler-pro

# Firestoreルールをデプロイ
firebase deploy --only firestore:rules

# インデックスをデプロイ
firebase deploy --only firestore:indexes
```

## 5. 初期データの作成

### 管理者アカウントの作成スクリプト
`scripts/createAdmin.js`を作成：

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  // あなたのFirebase設定をここに貼り付け
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function createAdminUser() {
  try {
    // 管理者アカウント作成
    const adminCred = await createUserWithEmailAndPassword(
      auth,
      'admin@example.com',
      'admin123456'
    );

    // Firestoreにユーザー情報を保存
    await setDoc(doc(db, 'users', adminCred.user.uid), {
      id: adminCred.user.uid,
      email: 'admin@example.com',
      name: '管理者',
      role: 'admin',
      createdAt: new Date()
    });

    await setDoc(doc(db, 'userProfiles', adminCred.user.uid), {
      name: '管理者',
      displayOrder: 0
    });

    console.log('管理者アカウントを作成しました');
    console.log('メール: admin@example.com');
    console.log('パスワード: admin123456');

    // 一般ユーザー作成
    const userCred = await createUserWithEmailAndPassword(
      auth,
      'user@example.com',
      'user123456'
    );

    await setDoc(doc(db, 'users', userCred.user.uid), {
      id: userCred.user.uid,
      email: 'user@example.com',
      name: 'テストユーザー',
      role: 'user',
      createdAt: new Date()
    });

    await setDoc(doc(db, 'userProfiles', userCred.user.uid), {
      name: 'テストユーザー',
      displayOrder: 1
    });

    console.log('テストユーザーを作成しました');
    console.log('メール: user@example.com');
    console.log('パスワード: user123456');

  } catch (error) {
    console.error('エラー:', error);
  }
  process.exit(0);
}

createAdminUser();
```

実行：
```bash
node scripts/createAdmin.js
```

## 6. 開発サーバーの起動

### Firebaseエミュレーター（オプション）
```bash
# エミュレーターを使う場合
firebase emulators:start
```

### Vite開発サーバー
```bash
npm run dev
```

アクセス: http://localhost:5173

## 7. 動作確認

1. ブラウザでアプリケーションを開く
2. 作成したアカウントでログイン：
   - 管理者: `admin@example.com` / `admin123456`
   - ユーザー: `user@example.com` / `user123456`
3. 各機能をテスト：
   - シフト作成
   - 掲示板投稿
   - 管理者機能（管理者アカウントのみ）

## 8. 本番環境へのデプロイ（オプション）

```bash
# ビルド
npm run build

# Firebaseにデプロイ
firebase deploy
```

## トラブルシューティング

### よくある問題と解決方法

1. **「Permission denied」エラー**
   - Firestoreルールが正しくデプロイされているか確認
   - `firebase deploy --only firestore:rules`

2. **ログインできない**
   - Firebase AuthenticationでEmail/Passwordが有効になっているか確認
   - 環境変数が正しく設定されているか確認

3. **データが表示されない**
   - Firestoreのインデックスが作成されているか確認
   - ブラウザのコンソールでエラーを確認

4. **Cloud Functionsが動かない**
   - Blazeプラン（従量課金）にアップグレードが必要
   - functionsフォルダでnpm installを実行

## サポート

問題が解決しない場合：
1. ブラウザのコンソールログを確認
2. Firebase コンソールのログを確認
3. `firebase.json`と`.firebaserc`の設定を確認

## 次のステップ

- カスタムドメインの設定
- バックアップの設定
- モニタリングの設定
- パフォーマンスの最適化