# Shift Scheduler Pro - Firebase実装ガイド

## 📋 概要
Shift Scheduler ProをFirebaseベースのリアルタイムWebアプリケーションにリファクタリングしました。

## 🚀 実装された機能

### ✅ 完了したタスク
1. **Firebase設定**
   - Firebase SDK統合
   - プロジェクト構成設定
   - 環境変数設定（.env.example）

2. **認証システム**
   - Firebase Authentication実装
   - メール/パスワード認証
   - サインアップ/サインイン機能
   - セッション管理
   - パスワードリセット機能

3. **Firestoreデータベース**
   - データモデル設計
   - リアルタイム同期
   - オフライン対応
   - 複合インデックス設定

4. **セキュリティ**
   - Firestoreセキュリティルール
   - ロールベースアクセス制御（RBAC）
   - ユーザー権限管理

5. **Cloud Functions**
   - ユーザー作成時の自動プロファイル生成
   - 定期実行（毎日のリマインダー）
   - 管理者機能（一括承認、ユーザー昇格）
   - CSVエクスポート機能

6. **サービス層**
   - AuthService（認証）
   - ShiftService（シフト管理）
   - PostService（掲示板）
   - UserService（ユーザー管理）

## 📦 必要な設定

### 1. Firebaseプロジェクトの作成
```bash
# Firebase CLIのインストール
npm install -g firebase-tools

# Firebaseにログイン
firebase login

# プロジェクトの初期化
firebase init
```

### 2. 環境変数の設定
`.env.local`ファイルを作成し、以下を設定：
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### 3. Firebaseサービスの有効化
Firebaseコンソールで以下を有効化：
- Authentication（メール/パスワード）
- Cloud Firestore
- Cloud Functions（Blazeプラン必要）

## 🛠️ 開発環境のセットアップ

### フロントエンド
```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

### Cloud Functions
```bash
# functionsディレクトリに移動
cd functions

# 依存関係のインストール
npm install

# TypeScriptのビルド
npm run build
```

### Firebaseエミュレーター
```bash
# エミュレーターの起動
firebase emulators:start

# 特定のサービスのみ
firebase emulators:start --only firestore,auth
```

## 🚢 デプロイ

### Firestoreルールのデプロイ
```bash
firebase deploy --only firestore:rules
```

### Cloud Functionsのデプロイ
```bash
firebase deploy --only functions
```

### ホスティング（Viteビルド後）
```bash
# ビルド
npm run build

# デプロイ
firebase deploy --only hosting
```

### すべてを一括デプロイ
```bash
firebase deploy
```

## 📁 プロジェクト構造
```
shift-scheduler-pro/
├── src/
│   ├── config/
│   │   └── firebase.ts         # Firebase初期化
│   ├── contexts/
│   │   └── FirebaseAuthContext.tsx # 認証コンテキスト
│   ├── services/
│   │   ├── auth.service.ts     # 認証サービス
│   │   ├── shift.service.ts    # シフト管理
│   │   ├── post.service.ts     # 掲示板
│   │   ├── user.service.ts     # ユーザー管理
│   │   └── api.ts              # 互換性レイヤー
│   └── hooks/
│       ├── useShifts.ts        # シフトフック
│       └── usePosts.ts         # 掲示板フック
├── functions/                   # Cloud Functions
├── firestore.rules             # セキュリティルール
├── firestore.indexes.json      # インデックス定義
└── firebase.json               # Firebase設定
```

## 🔐 セキュリティ考慮事項
- 環境変数を.gitignoreに追加
- APIキーは公開リポジトリにコミットしない
- Firestoreルールは本番環境用に最適化
- Cloud Functionsでセンシティブな処理を実行

## 📝 次のステップ
1. **本番環境の設定**
   - Firebaseプロジェクトを本番用に作成
   - 環境変数を本番用に設定
   - カスタムドメインの設定

2. **機能拡張**
   - プッシュ通知の実装
   - メール通知の追加
   - レポート機能の強化

3. **パフォーマンス最適化**
   - Firestore複合クエリの最適化
   - キャッシュ戦略の実装
   - バンドルサイズの最適化

## 🆘 トラブルシューティング
- **認証エラー**: Firebase Authenticationの設定を確認
- **権限エラー**: Firestoreセキュリティルールを確認
- **関数エラー**: Cloud Functionsのログを確認（`firebase functions:log`）

## 📚 参考資料
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Cloud Functions for Firebase](https://firebase.google.com/docs/functions)