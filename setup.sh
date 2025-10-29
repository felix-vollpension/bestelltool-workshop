#!/bin/bash

echo "🎂 Pensn Tortenbestellung - Setup"
echo "=================================="
echo ""

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
cd ..

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "Next steps:"
echo "1. Create Cloudflare D1 database:"
echo "   cd backend && npx wrangler d1 create tortenbestellung-db"
echo ""
echo "2. Update database_id in backend/wrangler.toml"
echo ""
echo "3. Run database migrations:"
echo "   cd backend && npm run db:migrate"
echo ""
echo "4. Start development servers:"
echo "   npm run dev (from root)"
echo ""
echo "🎉 Happy coding!"

