# SPADE Flood Risk Dashboard

A modern, realtime dashboard built with **Next.js 16**, **React 19**, and **Recharts** for monitoring a SPADE multi-agent flood-risk simulation system.

## 🎯 Features

### Dashboard Components
- **KPI Cards**: Global model accuracy, alert count, max water level, active danger regions
- **Region Status Panels**: Per-region water level gauges with risk metrics (rain, soil moisture, river flow/speed)
- **Realtime Charts**: 
  - Water level trends across 3 regions with threshold visualization
  - Rain rate patterns over time
- **Alerts Panel**: Active alerts with grouping, timestamps, and dismiss functionality
- **Event Timeline**: Last 50 events with type-based color coding

### Technical Features
- **Server-Sent Events (SSE)** for true realtime updates
- **Automatic fallback to polling** (2s interval) if SSE unavailable
- **In-memory event buffer** (last 1000 events)
- **Rolling chart history** (120 points per metric)
- **Responsive design** (mobile, tablet, desktop)
- **Dark/light mode compatible**

## 📊 Architecture

```
SPADE Backend (Python)
    ↓
POST /api/spade/events
    ↓
Next.js API Routes
    ├── Event Buffer (in-memory)
    ├── SSE Stream (/api/spade/events/stream)
    └── Polling Fallback (/api/spade/events/latest)
    ↓
useEventStream Hook
    ↓
React Dashboard Components
```

## 🚀 Quick Start

### 1. Installation

```bash
# Clone or download the project
npm install

# Start development server
npm run dev
```

Dashboard runs at: **http://localhost:3000/dashboard**

### 2. Connect Your Backend

The SPADE backend needs to send events to the dashboard:

```python
# In your Python SPADE backend
FRONTEND_URL = "http://localhost:3000"  # or your deployed URL

# Send events via:
bridge.send_event(
    event_type="RISK_STREAM_UPDATE",
    data={
        "regions": {
            "0": {"rain_mm_h": 2.5, "soil_moisture": 0.42, ...},
            "1": {...},
            "2": {...}
        }
    },
    source="RiskStream",
    message="Risk stream updated"
)
```

### 3. Test Events (Optional)

To test the dashboard without a backend:

```bash
# Terminal 1: Start dashboard
npm run dev

# Terminal 2: Run test events
npx ts-node scripts/test-events.ts
```

## 📋 Event Types

The dashboard handles all standard SPADE events:

| Event | Purpose |
|-------|---------|
| `SIMULATION_START` | Initialize dashboard |
| `SIMULATION_END` | Finalize dashboard |
| `RISK_STREAM_UPDATE` | Update risk features (rain, soil, flow, speed) |
| `WATER_LEVEL_UPDATE` | Update water levels and threshold |
| `WATER_LEVEL_ALERT` | Region exceeded threshold |
| `WATER_LEVEL_CLEAR` | Region returned below threshold |
| `TRAINING_START/COMPLETE` | Model training events |
| `AGGREGATION_START/COMPLETE` | Parameter aggregation |
| `GLOBAL_MODEL_READY` | Global model accuracy available |
| `PARAMS_SENT/RECEIVED` | Parameter server events |
| `CEA_START` | Coordinator agent started |

See [SPADE_SETUP.md](./SPADE_SETUP.md) for complete event format specifications.

## 🏗️ Project Structure

```
├── app/
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Redirect to dashboard
│   ├── dashboard/
│   │   └── page.tsx         # Main dashboard component
│   └── api/spade/
│       ├── events/          # Event submission & streaming
│       ├── events/latest/   # Polling fallback
│       └── reset/           # Dashboard reset
├── components/spade/
│   ├── kpi-cards.tsx        # KPI metric cards
│   ├── region-card.tsx      # Region status card
│   ├── water-level-chart.tsx# Water level line chart
│   ├── risk-chart.tsx       # Rain rate chart
│   ├── alerts-panel.tsx     # Alerts list
│   ├── events-table.tsx     # Event timeline
│   └── connection-status.tsx# Connection indicator
├── hooks/
│   └── use-event-stream.ts  # SSE/polling hook
├── scripts/
│   └── test-events.ts       # Test event generator
├── SPADE_SETUP.md           # Setup & configuration guide
└── README_SPADE.md          # This file
```

## ⚙️ Configuration

### Environment Variables

Create `.env.local`:
```env
# Backend URL (for development)
NEXT_PUBLIC_SPADE_BACKEND_URL=http://localhost:3000

# Polling interval in milliseconds (default: 2000)
NEXT_PUBLIC_SPADE_POLL_INTERVAL=2000
```

### Customization

**Change polling interval:**
```typescript
// hooks/use-event-stream.ts
const pollInterval = 5000; // 5 seconds
```

**Change max chart points:**
```typescript
// app/dashboard/page.tsx
const MAX_CHART_POINTS = 240; // 2x history
```

**Add new event types:**
```typescript
// app/dashboard/page.tsx
case 'MY_NEW_EVENT':
  // Handle event
  break;
```

## 🔧 API Endpoints

### POST /api/spade/events
Submit a new event.

**Request:**
```json
{
  "type": "WATER_LEVEL_UPDATE",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "source": "WaterSensor",
  "message": "Levels updated",
  "data": {
    "levels": {"0": 2.5, "1": 2.8, "2": 4.2},
    "threshold": 4.0
  }
}
```

**Response:**
```json
{"success": true}
```

### GET /api/spade/events/stream
Server-Sent Events endpoint.

**Connection:**
```javascript
const eventSource = new EventSource('/api/spade/events/stream');
eventSource.onmessage = (e) => {
  const event = JSON.parse(e.data);
  console.log(event);
};
```

### GET /api/spade/events/latest
Polling endpoint (fallback).

**Response:**
```json
{
  "events": [
    {
      "type": "RISK_STREAM_UPDATE",
      "timestamp": "2024-01-15T10:30:45.123Z",
      ...
    }
  ]
}
```

### POST /api/spade/reset
Clear dashboard state.

## 📱 Features Breakdown

### KPI Cards
- **Global Accuracy**: From `GLOBAL_MODEL_READY` event
- **Total Alerts**: Count of `WATER_LEVEL_ALERT` events
- **Max Water Level**: Highest water level across all regions
- **Danger Regions**: Regions with water level >= threshold

### Region Cards
Per-region display with:
- **Gauge**: Visual water level representation (color-coded: cyan=OK, red=DANGER)
- **Risk Table**: Current rain, soil moisture, river flow, river speed
- **Status Badge**: OK or DANGER based on threshold
- **Neighbors**: Connected regions in P2P topology

### Charts
- **Water Levels**: Line chart with 3 series (regions) + threshold line
- **Rain Rates**: Line chart showing precipitation patterns
- **Auto-scaling**: Y-axis adjusts to data range
- **Interactive tooltips**: Hover for exact values

### Alerts Panel
- **Display**: Last 20 alerts (WATER_LEVEL_ALERT/CLEAR)
- **Grouping**: Identical consecutive alerts show count multiplier
- **Timestamps**: Relative time (e.g., "2 minutes ago")
- **Dismiss**: Clear individual alerts from view

### Event Timeline
- **Last 50 events**: Chronological order
- **Color coding**: Event type determines badge color
- **Columns**: Time (relative), Type, Source, Message
- **Auto-scroll**: Table scrolls to show newest events

## 🧪 Testing

### Test Events Script
```bash
npx ts-node scripts/test-events.ts
```

Simulates a complete flood scenario:
1. Simulation start
2. Agent initialization
3. Continuous risk updates
4. Water level spike → alert
5. Water level return → clear
6. Training & aggregation
7. Simulation end

## 🚢 Deployment

### Vercel

1. **Connect GitHub repo** to Vercel
2. **Set environment variables** in project settings:
   - `NEXT_PUBLIC_SPADE_BACKEND_URL` = your backend URL
3. **Deploy** (automatic on push)

### Environment Setup
```bash
# Production backend URL
NEXT_PUBLIC_SPADE_BACKEND_URL=https://your-backend.example.com
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm ci && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📊 State Management

The dashboard maintains several pieces of state:

- **Region States**: Water level, features, danger flag (3 regions)
- **Chart Data**: Rolling buffer of 120 points per metric
- **Alerts**: All water level alerts (with deduplication)
- **Events**: Last 200 received events
- **Simulation Status**: Running/Ended
- **Global Accuracy**: Latest from aggregation

All state is client-side and in-memory. Refresh resets the dashboard.

## 🐛 Troubleshooting

### No events appearing
1. Verify backend sends to `POST /api/spade/events`
2. Check backend URL in environment
3. Open browser DevTools → Network tab
4. Look for `POST /api/spade/events` requests

### Charts not updating
- Ensure `RISK_STREAM_UPDATE` and `WATER_LEVEL_UPDATE` events arrive
- Check data format matches specification
- Max 120 points per metric (older data is dropped)

### SSE not connecting
- Dashboard automatically falls back to polling
- Check for proxy/firewall blocking WebSocket
- Polling still provides real-time updates (~2s delay)

### Alerts not showing
- Verify `WATER_LEVEL_ALERT` events have correct format
- Check region_id is 0, 1, or 2
- Check threshold value is set in `WATER_LEVEL_UPDATE`

## 📈 Performance

- **Event processing**: O(1) per event
- **Chart rendering**: Efficient with Recharts (120 points max)
- **Memory usage**: Minimal (~10MB for full history)
- **SSE overhead**: Negligible (heartbeat every 30s)
- **Polling fallback**: ~2s interval, <1KB per request

## 🎨 Styling

Built with:
- **Tailwind CSS** for responsive layout
- **shadcn/ui** for component library
- **Lucide icons** for visual elements
- **Recharts** for data visualization
- **Date-fns** for time formatting

Fully supports dark/light mode via next-themes.

## 📚 Documentation

- [SPADE_SETUP.md](./SPADE_SETUP.md) - Detailed setup and configuration
- Inline code comments in components
- Event format examples in test script

## 🤝 Contributing

To extend the dashboard:

1. **Add new event type**: Update switch in `app/dashboard/page.tsx`
2. **New chart**: Create component in `components/spade/`
3. **New KPI**: Add to KPI calculation in dashboard page
4. **Custom styling**: Edit Tailwind classes or `globals.css`

## 📄 License

Created with v0.app

---

**Questions?** See [SPADE_SETUP.md](./SPADE_SETUP.md) for comprehensive configuration guide.
