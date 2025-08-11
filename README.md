# Real-time Donation Leaderboard with AI Predictions

A full-stack TypeScript application featuring real-time donation tracking, leaderboards, and AI-powered predictions.

## Features

- **Real-time Donation Tracking**: Submit donations with optional messages
- **Live Leaderboard**: Auto-updating leaderboard via polling (every 3 seconds)
- **AI Predictions**: Predict rising donors and daily totals using OpenAI
- **Redis Integration**: Sorted Sets for rankings, Streams for events, Time Series for history
- **Responsive UI**: Modern React interface with smooth animations

## Tech Stack

- **Frontend**: React + TypeScript + Vite + SCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: Redis Cloud (Sorted Sets, Streams, Time Series)
- **AI**: OpenAI API for predictions

## Quick Start

### Prerequisites

- Node.js 18+
- Redis Cloud account (or local Redis with RedisTimeSeries module)
- OpenAI API key

### Setup

1. **Clone and install dependencies:**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

2. **Configure environment variables:**

Backend (`backend/.env`):
```env
PORT=3001
REDIS_URL=redis://your-redis-cloud-url:port
REDIS_PASSWORD=your-redis-password
OPENAI_API_KEY=your-openai-api-key
```

Frontend (`frontend/.env`):
```env
VITE_API_URL=http://localhost:3001
```

3. **Start the services:**

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

4. **Seed test data (optional):**
```bash
cd backend
npm run seed
```

5. **Open your browser:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Project Structure

```
leaderboard-donation/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── services/        # Business logic
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Helper functions
│   ├── scripts/            # Seed data script
│   └── package.json
├── frontend/               # React + TypeScript UI
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API client
│   │   ├── types/         # TypeScript interfaces
│   │   └── styles/        # SCSS stylesheets
│   └── package.json
└── README.md
```

## API Endpoints

- `POST /api/donations` - Submit a new donation
- `GET /api/leaderboard` - Get current leaderboard
- `GET /api/predictions` - Get AI predictions
- `GET /api/donations/history/:donorId` - Get donor's history

## Redis Data Structure

- **Sorted Set**: `leaderboard` (donor_id → total_amount)
- **Streams**: `donations:stream` (donation events)
- **Time Series**: `donations:ts:{donor_id}` (historical data)

## License

MIT License - feel free to use this project as a starting point for your own applications.
