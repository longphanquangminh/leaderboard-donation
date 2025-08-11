# Setup Guide - Donation Leaderboard

This guide will help you set up and run the Real-time Donation Leaderboard application locally.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Redis** - Either local installation or Redis Cloud account
- **OpenAI API Key** - [Get one here](https://platform.openai.com/api-keys)

## Quick Setup

### 1. Automated Setup (Recommended)

Run the setup script to install all dependencies:

```bash
./setup.sh
```

### 2. Manual Setup

If you prefer manual setup:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Configuration

### Backend Configuration

Edit `backend/.env`:

```env
PORT=3001
REDIS_URL=redis://your-redis-host:6379
REDIS_PASSWORD=your-redis-password
OPENAI_API_KEY=your-openai-api-key
```

**Redis Options:**

1. **Local Redis:**
   ```env
   REDIS_URL=redis://localhost:6379
   REDIS_PASSWORD=
   ```

2. **Redis Cloud:**
   ```env
   REDIS_URL=redis://redis-12345.c1.us-east-1-1.ec2.cloud.redislabs.com:12345
   REDIS_PASSWORD=your-password
   ```

### Frontend Configuration

Edit `frontend/.env` (usually no changes needed):

```env
VITE_API_URL=http://localhost:3001
```

## Running the Application

### Start Backend

```bash
cd backend
npm run dev
```

The backend will start on http://localhost:3001

### Start Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on http://localhost:5173

### Seed Test Data (Optional)

To populate the application with sample donations:

```bash
cd backend
npm run seed
```

## Redis Setup Options

### Option 1: Local Redis (Development)

1. **Install Redis:**
   - macOS: `brew install redis`
   - Ubuntu: `sudo apt install redis-server`
   - Windows: Use Redis for Windows or WSL

2. **Start Redis:**
   ```bash
   redis-server
   ```

3. **Verify Redis:**
   ```bash
   redis-cli ping
   # Should return: PONG
   ```

### Option 2: Redis Cloud (Recommended)

1. Sign up at [Redis Cloud](https://redis.com/try-free/)
2. Create a new database
3. Copy the connection details to your `.env` file

### Option 3: Docker Redis

```bash
docker run -d --name redis -p 6379:6379 redis:alpine
```

## OpenAI API Setup

1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add it to `backend/.env` as `OPENAI_API_KEY`

**Note:** The application will work without OpenAI (using fallback predictions), but AI features will be limited.

## Verification

### Health Checks

1. **Backend Health:**
   ```bash
   curl http://localhost:3001/health
   ```

2. **Frontend Access:**
   Open http://localhost:5173 in your browser

### Test API Endpoints

```bash
# Get leaderboard
curl http://localhost:3001/api/leaderboard

# Submit a test donation
curl -X POST http://localhost:3001/api/donations \
  -H "Content-Type: application/json" \
  -d '{"donorName":"Test User","amount":25.50,"message":"Test donation"}'

# Get predictions
curl http://localhost:3001/api/predictions
```

## Troubleshooting

### Common Issues

1. **Redis Connection Failed:**
   - Check Redis is running: `redis-cli ping`
   - Verify connection string in `.env`
   - Check firewall settings

2. **OpenAI API Errors:**
   - Verify API key is correct
   - Check API quota/billing
   - Ensure key has proper permissions

3. **Port Already in Use:**
   - Change `PORT` in `backend/.env`
   - Update `VITE_API_URL` in `frontend/.env`

4. **CORS Errors:**
   - Ensure frontend URL matches backend CORS settings
   - Check both services are running

### Debug Mode

Enable debug logging:

```bash
# Backend with debug logs
cd backend
DEBUG=* npm run dev

# Check browser console for frontend errors
```

### Reset Data

To clear all donation data:

```bash
redis-cli FLUSHALL
```

## Production Deployment

### Environment Variables

Set these for production:

```env
NODE_ENV=production
PORT=3001
REDIS_URL=your-production-redis-url
REDIS_PASSWORD=your-production-redis-password
OPENAI_API_KEY=your-production-openai-key
FRONTEND_URL=https://your-frontend-domain.com
```

### Build Commands

```bash
# Build backend
cd backend
npm run build

# Build frontend
cd frontend
npm run build
```

### Process Management

Use PM2 for production:

```bash
npm install -g pm2

# Start backend
cd backend
pm2 start dist/index.js --name "donation-backend"

# Serve frontend (with nginx or similar)
cd frontend
# Serve dist/ folder with your web server
```

## API Documentation

### Endpoints

- `POST /api/donations` - Submit donation
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/predictions` - Get AI predictions
- `GET /api/donations/history/:donorId` - Get donor history
- `GET /api/stats` - Get general statistics
- `GET /health` - Health check

### Rate Limiting

The application includes basic rate limiting. For production, consider:
- Redis-based rate limiting
- API key authentication
- Request validation middleware

## Support

If you encounter issues:

1. Check the console logs (both frontend and backend)
2. Verify all environment variables are set correctly
3. Ensure Redis and OpenAI services are accessible
4. Review the troubleshooting section above

For additional help, check the project README or create an issue in the repository.
