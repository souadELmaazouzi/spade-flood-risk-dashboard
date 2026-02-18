# SPADE Dashboard - Setup & Configuration

## Overview

This is a realtime dashboard for the SPADE multi-agent flood-risk simulation system. The frontend automatically streams events from the backend and displays:

- **KPI Cards**: Global accuracy, alert count, max water level, danger regions
- **Region Status**: Individual region cards with water level gauges and risk features
- **Realtime Charts**: Water levels and rain rates over time
- **Alerts Panel**: Recent water level alerts with grouping
- **Event Timeline**: Last 50 events with type-based color coding

## Architecture

### Event Flow

```
Backend (Python SPADE)
  ↓
POST /api/spade/events  (event submission)
  ↓
Event Buffer (in-memory, max 1000 events)
  ↓
SSE Stream (/api/spade/events/stream)
  ↓ or (fallback)
  ↓
Polling (/api/spade/events/latest)
  ↓
React Components (Dashboard)
```

### API Endpoints

#### `POST /api/spade/events`
Receive events from the backend. Each event should have:
```json
{
  "type": "EVENT_NAME",
  "timestamp": "ISO_8601_DATE",
  "source": "AgentName",
  "message": "Human readable message",
  "data": { /* event specific data */ }
}
```

#### `GET /api/spade/events/stream`
Server-Sent Events endpoint for realtime updates. Includes:
- All buffered events on connection
- New events as they arrive
- Heartbeat every 30s to keep connection alive

#### `GET /api/spade/events/latest`
Polling endpoint (fallback if SSE unavailable). Returns:
```json
{
  "events": [/* array of events */]
}
```

#### `POST /api/spade/reset`
Reset dashboard state (clears event buffer).

## Running the Dashboard

### 1. Development

```bash
# Install dependencies (if needed)
npm install

# Start the development server
npm run dev

# Dashboard will be available at http://localhost:3000/dashboard
```

### 2. Backend Configuration

Update the backend to send events to your frontend:

**Python SPADE Backend:**
```python
FRONTEND_URL = "http://localhost:3000"  # or your deployed URL

# Events are sent via POST to /api/spade/events
bridge.send_event(event_type, data, source, message)
```

### 3. Event Types Handled

The dashboard recognizes these event types:

**Simulation Control:**
- `SIMULATION_START` - Simulation started
- `SIMULATION_END` - Simulation ended

**Agents Starting:**
- `RISK_STREAM_START` - RiskStreamAgent started
- `WATER_SENSOR_START` - SensorWaterLevelAgent started
- `CEA_START` - CoordinatorEmergencyAgent started

**Realtime Data Updates:**
- `RISK_STREAM_UPDATE` - Updated risk features (rain, soil, flow, speed)
- `WATER_LEVEL_UPDATE` - Updated water levels and threshold

**Alerts:**
- `WATER_LEVEL_ALERT` - Water level exceeded threshold
- `WATER_LEVEL_CLEAR` - Water level returned below threshold
- `WATER_LEVEL_ALERT_RECEIVED` - P2P alert received from neighbor

**Training & Aggregation:**
- `TRAINING_START` - Training started
- `TRAINING_COMPLETE` - Training finished
- `PARAMS_SENT` - Parameters sent to CEA
- `PARAMS_RECEIVED` - CEA received parameters
- `AGGREGATION_START` - Model aggregation started
- `AGGREGATION_COMPLETE` - Model aggregation finished
- `GLOBAL_MODEL_READY` - Global model ready with accuracy

## Data Format Expected

### RISK_STREAM_UPDATE
```json
{
  "type": "RISK_STREAM_UPDATE",
  "data": {
    "regions": {
      "0": {
        "rain_mm_h": 2.5,
        "soil_moisture": 0.42,
        "river_flow": 85.3,
        "river_speed": 1.2
      },
      "1": { /* ... */ },
      "2": { /* ... */ }
    }
  }
}
```

### WATER_LEVEL_UPDATE
```json
{
  "type": "WATER_LEVEL_UPDATE",
  "data": {
    "levels": {
      "0": 3.5,
      "1": 2.8,
      "2": 4.2
    },
    "threshold": 4.0
  }
}
```

### WATER_LEVEL_ALERT
```json
{
  "type": "WATER_LEVEL_ALERT",
  "data": {
    "region_id": 2,
    "water_level": 4.15,
    "threshold": 4.0
  }
}
```

### GLOBAL_MODEL_READY
```json
{
  "type": "GLOBAL_MODEL_READY",
  "data": {
    "accuracy": 0.847
  }
}
```

## State Management

The dashboard maintains:

1. **Region States** - Water level, features (rain, soil, flow, speed), danger flag
2. **Chart Data** - Rolling buffer of 120 data points per metric
3. **Alerts** - List of all WATER_LEVEL_ALERT/CLEAR events
4. **Events** - Last 200 events received
5. **KPIs** - Derived from region states and alerts

### Alert Grouping

Identical alerts (same type, region) are grouped with a count multiplier in the UI:
- Multiple alerts show "×3" badge
- Prevents visual spam from repeated events

### Chart Limitations

- Max 120 points per region per metric
- Oldest points are dropped when limit reached
- X-axis shows time intervals (HH:mm:ss)

## Deployment

### Vercel

1. Push code to GitHub
2. Connect GitHub repo in Vercel
3. Set environment variables (if needed)
4. Deploy

The backend should be configured with:
```
FRONTEND_URL = "https://your-vercel-domain.vercel.app"
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Troubleshooting

### No events appearing

1. Check backend is sending events to `POST /api/spade/events`
2. Check browser console for errors
3. Check network tab for failed requests
4. Verify `FRONTEND_URL` in backend matches your frontend URL

### SSE not working

- Dashboard falls back to polling (2s interval)
- Check if proxy/firewall blocks SSE connections
- Polling should still work for real-time updates

### Charts not updating

- Charts need both `RISK_STREAM_UPDATE` and `WATER_LEVEL_UPDATE` events
- Check event payload has correct data format
- Maximum 120 points shown; older data is discarded

## Customization

### Change polling interval
Edit `hooks/use-event-stream.ts`:
```typescript
const pollInterval = 2000; // ms
```

### Change max chart points
Edit `app/dashboard/page.tsx`:
```typescript
const MAX_CHART_POINTS = 120;
```

### Change colors
Edit component files or `globals.css` to modify Tailwind color scheme.

### Add new event types
Add a new `case` in the event processing switch statement in `app/dashboard/page.tsx`.
