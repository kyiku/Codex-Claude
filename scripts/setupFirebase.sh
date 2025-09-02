#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔥 Firebase自動セットアップスクリプト${NC}"
echo "================================================"

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo -e "${RED}❌ Firebase CLIがインストールされていません${NC}"
    echo "npm install -g firebase-tools を実行してください"
    exit 1
fi

echo -e "${GREEN}✅ Firebase CLI: $(firebase --version)${NC}"

# Check if logged in
echo -e "\n${YELLOW}📋 Firebase ログイン状態を確認中...${NC}"
if ! firebase login:list | grep -q "@"; then
    echo -e "${YELLOW}ログインが必要です${NC}"
    firebase login
fi

echo -e "${GREEN}✅ ログイン済み: $(firebase login:list)${NC}"

# Project setup
echo -e "\n${BLUE}🚀 Firebaseプロジェクトのセットアップ${NC}"
echo "================================================"
echo -e "${YELLOW}重要: 事前にFirebaseコンソールでプロジェクトを作成してください${NC}"
echo "https://console.firebase.google.com/"
echo ""
echo "必要な作業:"
echo "1. 新規プロジェクトを作成"
echo "2. Authentication > Sign-in method > メール/パスワードを有効化"
echo "3. Firestore Database > データベースを作成（asia-northeast1）"
echo ""
read -p "上記の作業が完了したら、Enterキーを押してください..."

# Get project ID
echo -e "\n${YELLOW}利用可能なプロジェクト:${NC}"
firebase projects:list

echo ""
read -p "使用するプロジェクトIDを入力してください: " PROJECT_ID

if [ -z "$PROJECT_ID" ]; then
    echo -e "${RED}プロジェクトIDが入力されていません${NC}"
    exit 1
fi

# Use the project
echo -e "\n${YELLOW}プロジェクトを設定中...${NC}"
firebase use $PROJECT_ID

if [ $? -ne 0 ]; then
    echo -e "${RED}プロジェクトの設定に失敗しました${NC}"
    exit 1
fi

echo -e "${GREEN}✅ プロジェクト設定完了: $PROJECT_ID${NC}"

# Initialize Firebase
echo -e "\n${BLUE}📦 Firebase初期化${NC}"
echo "================================================"

# Check if firebase.json exists
if [ ! -f "firebase.json" ]; then
    echo -e "${YELLOW}firebase.jsonが見つかりません。作成済みの設定を使用します。${NC}"
fi

# Deploy Firestore rules
echo -e "\n${YELLOW}🔐 Firestoreセキュリティルールをデプロイ中...${NC}"
firebase deploy --only firestore:rules

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ セキュリティルールのデプロイ完了${NC}"
else
    echo -e "${YELLOW}⚠️ セキュリティルールのデプロイに失敗しました（後で再試行してください）${NC}"
fi

# Deploy Firestore indexes
echo -e "\n${YELLOW}📇 Firestoreインデックスをデプロイ中...${NC}"
firebase deploy --only firestore:indexes

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ インデックスのデプロイ完了${NC}"
else
    echo -e "${YELLOW}⚠️ インデックスのデプロイに失敗しました（後で再試行してください）${NC}"
fi

# Get Firebase config
echo -e "\n${BLUE}⚙️ Firebase設定を取得中...${NC}"
echo "================================================"

# Get Web App config
echo -e "${YELLOW}Webアプリの設定を取得します${NC}"
echo "Firebaseコンソール > プロジェクトの設定 > マイアプリ から設定を取得します"
echo ""

firebase apps:list

echo ""
echo -e "${YELLOW}Webアプリがまだ作成されていない場合:${NC}"
echo "1. Firebaseコンソール > プロジェクトの設定"
echo "2. 「アプリを追加」 > Web (</>)"
echo "3. アプリ名を入力して登録"
echo ""
read -p "Webアプリの作成が完了したら、Enterキーを押してください..."

# Create .env.local
echo -e "\n${BLUE}📝 環境変数ファイルの作成${NC}"
echo "================================================"

if [ -f ".env.local" ]; then
    echo -e "${YELLOW}.env.localが既に存在します。バックアップを作成します。${NC}"
    cp .env.local .env.local.backup.$(date +%s)
fi

echo -e "${YELLOW}Firebase設定をコピーしてください:${NC}"
echo "Firebaseコンソール > プロジェクトの設定 > SDK設定とコンフィギュレーション"
echo ""
echo "以下の値を入力してください:"
echo ""

read -p "API Key (apiKey): " API_KEY
read -p "Auth Domain (authDomain): " AUTH_DOMAIN
read -p "Storage Bucket (storageBucket): " STORAGE_BUCKET
read -p "Messaging Sender ID (messagingSenderId): " SENDER_ID
read -p "App ID (appId): " APP_ID

# Create .env.local file
cat > .env.local << EOF
VITE_FIREBASE_API_KEY=$API_KEY
VITE_FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=$PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=$SENDER_ID
VITE_FIREBASE_APP_ID=$APP_ID
EOF

echo -e "${GREEN}✅ .env.localファイルを作成しました${NC}"

# Verify configuration
echo -e "\n${BLUE}🔍 設定の確認${NC}"
echo "================================================"
node scripts/checkFirebaseConfig.mjs

if [ $? -ne 0 ]; then
    echo -e "${RED}設定に問題があります。.env.localファイルを確認してください。${NC}"
    exit 1
fi

# Install dependencies
echo -e "\n${BLUE}📦 依存関係のインストール${NC}"
echo "================================================"
npm install

# Create initial data
echo -e "\n${BLUE}👥 初期データの作成${NC}"
echo "================================================"
echo -e "${YELLOW}テストユーザーとサンプルデータを作成します${NC}"
node scripts/createInitialData.mjs

# Summary
echo ""
echo "================================================"
echo -e "${GREEN}🎉 セットアップ完了！${NC}"
echo "================================================"
echo ""
echo -e "${BLUE}📋 作成されたテストアカウント:${NC}"
echo "----------------------------------------"
echo "管理者: admin@example.com / admin123456"
echo "ユーザー1: user1@example.com / user123456"
echo "ユーザー2: user2@example.com / user123456"
echo "ユーザー3: user3@example.com / user123456"
echo "----------------------------------------"
echo ""
echo -e "${GREEN}🚀 アプリケーションを起動:${NC}"
echo "npm run dev"
echo ""
echo -e "${BLUE}📖 その他のコマンド:${NC}"
echo "npm run firebase:emulators  # エミュレーター起動"
echo "npm run firebase:deploy     # 本番デプロイ"
echo ""