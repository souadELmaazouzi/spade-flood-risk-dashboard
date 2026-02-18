# Backend → Frontend Connection Guide

## Connection Status: ✅ 95% READY

Your Python backend (`agents_spade_connected.py`) is already configured to send events to this dashboard!

---

## How It Works

### 1. Backend Sends Events

Your Python code sends POST requests:

```python
# From agents_spade_connected.py (lines 106-128)
bridge.send_event(
    event_type="WATER_LEVEL_ALERT",
    data={"region_id": 0, "water_level": 4.2, "threshold": 4.0},
    source="WaterSensor",
    message="Water level critical in Region 0"
)
```

### 2. Frontend API Receives

```
POST http://localhost:3000/api/spade/events
Content-Type: application/json

{
  "type": "WATER_LEVEL_ALERT",
  "timestamp": "2025-02-08T10:30:00Z",
  "source": "WaterSensor",
  "message": "Water level critical in Region 0",
  "data": {
    "region_id": 0,
    "water_level": 4.2,
    "threshold": 4.0
  }
}
```

### 3. Frontend Streams via SSE

The hook `useEventStream` receives events via:
- **Primary**: Server-Sent Events (SSE) - real-time
- **Fallback**: Polling every 2 seconds - if SSE unavailable

### 4. Components React

Dashboard components automatically update based on event types:

```typescript
// Example from dashboard page
case 'WATER_LEVEL_ALERT': {
  const data = event.data as { region_id: number; water_level: number };
  // Updates alerts panel, region cards, charts
  break;
}
```

---

## Setup Instructions

### Step 1: Ensure Backend is Reachable

```bash
# In your Python environment, verify FRONTEND_URL
python -c "import agents_spade_connected; print(agents_spade_connected.FRONTEND_URL)"
# Should output: http://localhost:3000
```

### Step 2: Start Frontend

```bash
npm run dev
# Dashboard runs at http://localhost:3000/dashboard
```

### Step 3: Start Backend

```bash
# Terminal 2
python agents_spade_connected.py
```

You should see logs like:
```
[BRIDGE] ✅ Event 'SIMULATION_START' envoyé
[BRIDGE] ✅ Event 'RISK_STREAM_START' envoyé
[BRIDGE] ✅ Event 'WATER_SENSOR_START' envoyé
...
```

### Step 4: Watch Dashboard Update

All metrics and components update in real-time:
- ✅ Water level gauges
- ✅ Risk features table
- ✅ Alerts panel
- ✅ Event timeline
- ✅ Charts
- ✅ Training progress
- ✅ P2P communication
- ✅ Data flow metrics

---

## Event Type Mapping

| Backend Event | Frontend Component | Location |
|---------------|-------------------|----------|
| `SIMULATION_START/END` | Status pill in header | `KPICards` |
| `RISK_STREAM_UPDATE` | Risk table + chart | `RegionCard`, `RiskChart` |
| `WATER_LEVEL_UPDATE` | Water gauges + chart | `RegionCard`, `WaterLevelChart` |
| `WATER_LEVEL_ALERT` | Alert badge + panel | `AlertsPanel` |
| `WATER_LEVEL_CLEAR` | Alert removal | `AlertsPanel` |
| `TRAINING_START/COMPLETE` | Training progress bars | `TrainingProgress` |
| `PARAMS_RECEIVED/AGGREGATION_COMPLETE` | Parameter server status | `ParameterServer` |
| `NEIGHBOR_ALERT_RECEIVED` | P2P message list | `P2PCommunication` |
| `DATA_REQUEST/RESPONSE` | Data flow metrics | `DataFlow` |
| `GLOBAL_MODEL_READY` | Accuracy KPI card | `KPICards` |

---

## Troubleshooting

### Backend can't reach frontend?

**Error in backend logs:**
```
[BRIDGE] ❌ Impossible de contacter le frontend: Connection refused
```

**Fix:**
```bash
# Check frontend is running
curl http://localhost:3000/api/spade/events/latest
# Should return: {"events": []}

# Check firewall/network
netstat -tuln | grep 3000  # Linux/Mac
netstat -ano | findstr 3000  # Windows
```

### Events not showing up?

1. **Check backend is sending:**
```python
# Add debug in your script
print(f"[DEBUG] Sending event: {event_type}")
```

2. **Check API receives:**
```bash
# Monitor in another terminal
curl http://localhost:3000/api/spade/events/latest
# Should see events in response
```

3. **Check SSE stream:**
```bash
curl -N http://localhost:3000/api/spade/events/stream
# Should show events in real-time
```

### Event fields mismatch?

Backend sends:
```json
{
  "type": "...",
  "timestamp": "ISO string",
  "source": "...",
  "message": "...",
  "data": {...},
  "event_type": "..."  // <-- Extra field, ignored by frontend
}
```

Frontend expects (from `SpadeEvent` interface):
```typescript
{
  type: string;          // ✅ Used
  timestamp: string;     // ✅ Used
  source: string;        // ✅ Used
  message: string;       // ✅ Used
  data: Record<string, unknown>;  // ✅ Used
}
```

The extra `event_type` field is ignored - **no issue**.

---

## Performance Notes

### In-Memory Storage

- Frontend keeps **last 200 events** in state
- Backend keeps **last 1000 events** in API buffer
- Older events are discarded to save memory

### Polling Strategy

- Primary: SSE (real-time, zero latency)
- Fallback: Polling every 2 seconds (if SSE fails)
- Graceful degradation - works either way

### Recommended Backend Settings

From your `agents_spade_connected.py`:

```python
REALTIME_STEP_SEC = 1.0              # Internal tick
RISKSTREAM_PUSH_EVERY_SEC = 10.0     # Push risk every 10s
WATERLEVEL_PUSH_EVERY_SEC = 10.0     # Push water every 10s
WATER_ALERT_COOLDOWN_SEC = 20.0      # Anti-spam cooldown
```

These are well-balanced for real-time dashboards.

---

## Next Steps

1. Run `npm run dev` in frontend
2. Run `python agents_spade_connected.py` in backend
3. Open http://localhost:3000/dashboard
4. Watch real-time data flow!

For detailed component documentation, see:
- **COMPONENTS_ML.md** - ML pipeline components
- **INTEGRATION_GUIDE.md** - Custom event handling
- **PROJECT_SUMMARY.md** - Architecture overview

---

## Test Without Backend

If you want to test the frontend alone before connecting the backend:

```bash
npx ts-node scripts/test-events.ts
```

This simulates all events (including ML training, P2P alerts, etc.) without needing the Python backend.

