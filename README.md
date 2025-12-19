# TrackFlow Analytics

A simple user analytics application built with TypeScript throughout.

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB (Mongoose)
- **Frontend Dashboard**: React + TypeScript + Tailwind CSS
- **Tracking Script**: Vanilla JavaScript (TypeScript source)

## Project Structure

```
trackflow/
├── apps/
│   ├── backend/          # Express API server
│   └── frontend/         # React dashboard
├── packages/
│   └── tracker/          # Tracking script
├── package.json          # Root workspace config
├── pnpm-workspace.yaml   # pnpm workspace definition
└── turbo.json            # Turbo monorepo configuration
```

## Setup

### Prerequisites

- Node.js 20+
- pnpm (install with `npm install -g pnpm`)
- Docker Desktop (for MongoDB container)

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Start MongoDB using Docker Compose:
```bash
# Make sure Docker Desktop is running first, then:
docker-compose up -d

# Or use the npm script:
pnpm mongodb:up
```

This will start MongoDB in a Docker container on port 27017. The data will be persisted in a Docker volume.

3. Set up environment variables:

Backend (create `apps/backend/.env`):
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/trackflow
CORS_ORIGIN=http://localhost:5173
```

The MongoDB URI points to the Docker container by default.

## Docker Commands

Start MongoDB:
```bash
docker-compose up -d
```

Stop MongoDB:
```bash
docker-compose down
```

View MongoDB logs:
```bash
docker-compose logs -f mongodb
```

Remove MongoDB and data (⚠️ deletes all data):
```bash
docker-compose down -v
```

## Development

### Backend

```bash
pnpm dev:backend
# or
turbo run dev --filter=backend
```

The backend will run on `http://localhost:3001`

### Frontend Dashboard

```bash
pnpm dev:frontend
# or
turbo run dev --filter=frontend
```

The dashboard will run on `http://localhost:5173`

### Build Tracking Script

```bash
turbo run build --filter=tracker
```

This creates `packages/tracker/dist/tracker.browser.js` which can be embedded in any website.

## Usage

### Tracking Script

Include the tracking script on any website:

```html
<script src="http://localhost:3001/tracker.browser.js"></script>
<script>
  TrackFlow.init({
    apiUrl: 'http://localhost:3001'
  });
</script>
```

Or use the data attribute for auto-initialization:

```html
<script 
  src="http://localhost:3001/tracker.browser.js"
  data-trackflow-api="http://localhost:3001">
</script>
```

### API Endpoints

#### POST /api/events
Store a new event.

**Request:**
```json
{
  "sessionId": "uuid-v4",
  "type": "page_view" | "click",
  "pageUrl": "https://example.com/page",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "metadata": {
    "x": 100,
    "y": 200
  }
}
```

#### GET /api/sessions
Get list of all sessions with event counts and last activity.

**Response:**
```json
{
  "success": true,
  "sessions": [
    {
      "sessionId": "uuid-v4",
      "totalEvents": 42,
      "lastActivity": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

#### GET /api/sessions/:sessionId/events
Get ordered event list for a specific session.

**Response:**
```json
{
  "success": true,
  "sessionId": "uuid-v4",
  "events": [...],
  "count": 42
}
```

#### GET /api/heatmap?url=<pageUrl>
Get click coordinates for a specific page URL.

**Response:**
```json
{
  "success": true,
  "pageUrl": "https://example.com/page",
  "points": [
    {
      "x": 100,
      "y": 200,
      "count": 5
    }
  ],
  "totalClicks": 10
}
```

## Features

- ✅ Session tracking with UUID v4
- ✅ Automatic page view tracking
- ✅ Click event tracking with coordinates
- ✅ Sessions list view
- ✅ Session detail view (user journey)
- ✅ Heatmap visualization
- ✅ TypeScript throughout
- ✅ MongoDB aggregation for efficient queries
- ✅ Framework-agnostic tracking script

## Production Deployment

1. Build all packages:
```bash
pnpm build
```

2. Set production environment variables

3. Start backend:
```bash
pnpm start:backend
# or
turbo run start --filter=backend
```

4. Serve frontend (build output in `apps/frontend/dist`)

## License

ISC

