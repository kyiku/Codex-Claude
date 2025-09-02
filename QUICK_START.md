# 🚀 クイックスタートガイド

## 前提条件
- Node.js 18以上
- Firebaseアカウント
- Firebase CLIがインストール済み (`npm install -g firebase-tools`)

## 5分でセットアップ

### 1️⃣ Firebaseコンソールでプロジェクト作成（2分）
1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 「プロジェクトを作成」
3. プロジェクト名: 任意（例: shift-scheduler-pro）
4. Google Analytics: オフでOK
5. 作成完了を待つ

### 2️⃣ 必要なサービスを有効化（1分）

#### Authentication
- Authentication > 始める > メール/パスワード > 有効化 > 保存

#### Firestore
- Firestore Database > データベースの作成
- 本番環境モード > asia-northeast1（東京）> 作成

### 3️⃣ Firebase設定の取得（1分）
1. プロジェクトの設定（歯車）> 全般
2. 「アプリを追加」> ウェブ（</>）
3. アプリ名: 任意 > アプリを登録
4. Firebase SDK設定が表示される

### 4️⃣ ローカル環境設定（1分）

`.env.local`ファイルを作成:
```bash
# .env.exampleをコピー
cp .env.example .env.local
```

`.env.local`を編集して、Firebase設定を貼り付け:
```env
VITE_FIREBASE_API_KEY=AIzaSy...（実際の値）
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5️⃣ セットアップ実行（30秒）

```bash
# 設定チェック
npm run check-config

# Firebaseプロジェクトを使用
firebase use your-project-id

# セキュリティルールをデプロイ
npm run firebase:deploy:rules

# テストユーザーとデータを作成
npm run init-data
```

### 6️⃣ アプリ起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 を開く

## 🔑 ログイン情報

作成されたテストアカウント:
- **管理者**: admin@example.com / admin123456
- **ユーザー1**: user1@example.com / user123456
- **ユーザー2**: user2@example.com / user123456
- **ユーザー3**: user3@example.com / user123456

## ✅ 動作確認

1. 管理者でログイン
2. シフト管理画面を確認
3. ユーザーでログイン
4. シフト申請を作成
5. 掲示板に投稿

## 🛠️ よく使うコマンド

```bash
# 開発サーバー起動
npm run dev

# 設定確認
npm run check-config

# 初期データ作成
npm run init-data

# ビルド
npm run build

# Firebaseにデプロイ
npm run firebase:deploy

# エミュレーター起動（オプション）
npm run firebase:emulators
```

## ❓ トラブルシューティング

### エラー: Permission denied
→ `npm run firebase:deploy:rules` を実行

### エラー: Firebase設定が見つかりません
→ `.env.local`ファイルを確認

### エラー: ログインできない
→ FirebaseコンソールでAuthentication > メール/パスワードが有効か確認

### エラー: データが表示されない  
→ `npm run firebase:deploy:indexes` を実行

## 📚 詳細ドキュメント
- [セットアップガイド](./SETUP_GUIDE.md) - 詳細な設定方法
- [Firebase実装ガイド](./README_FIREBASE.md) - 技術詳細

## 🎉 完了！
これでShift Scheduler Proが使えるようになりました！