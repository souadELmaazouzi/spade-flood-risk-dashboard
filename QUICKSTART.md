# SPADE Dashboard - Quick Start Guide

Get the dashboard running in 5 minutes!

## 1️⃣ Install & Run (1 minute)

```bash
# Install dependencies (if not already done)
npm install

# Start development server
npm run dev

# Open browser: http://localhost:3000/dashboard
```

✅ Dashboard is now running!

## 2️⃣ Connect Your Backend (2 minutes)

### Option A: Python SPADE Backend

Update your backend to send events:

```python
import requests

FRONTEND_URL = "http://localhost:3000"  # Change to your URL in production

# Send event to dashboard
requests.post(
    f"{FRONTEND_URL}/api/spade/events",
    json={
        "type": "SIMULATION_START",
        "timestamp": datetime.now().isoformat(),
        "source": "YourAgent",
        "message": "Event description",
        "data": {"n_regions": 3}
    }
)
```

### Option B: Test with Mock Data (1 minute)

No backend? Test with our simulator:

```bash
# In another terminal
npx ts-node scripts/test-events.ts
```

Watch the dashboard fill with events! 🎉

## 3️⃣ Key Event Types

Send these events from your backend:

```python
# Simulation lifecycle
send_event("SIMULATION_START", {"n_regions": 3}, source="System")
send_event("SIMULATION_END", {}, source="System")

# Risk features (updates ~10 sec)
send_event("RISK_STREAM_UPDATE", {
    "regions": {
        "0": {"rain_mm_h": 2.5, "soil_moisture": 0.42, ...},
        "1": {...},
        "2": {...}
    }
}, source="RiskStream")

# Water levels (updates ~10 sec)
send_event("WATER_LEVEL_UPDATE", {
    "levels": {"0": 2.5, "1": 2.8, "2": 4.2},
    "threshold": 4.0
}, source="WaterSensor")

# Alerts
send_event("WATER_LEVEL_ALERT", {
    "region_id": 2,
    "water_level": 4.15,
    "threshold": 4.0
}, source="WaterSensor")

# Model accuracy
send_event("GLOBAL_MODEL_READY", {
    "accuracy": 0.847
}, source="CEA")
```

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for all event types.

## 4️⃣ What You'll See

### Header
- Status: Running/Stopped
- Connection: Connected/Disconnected

### KPI Cards (4 metrics)
- Global Accuracy from your model
- Number of water alerts
- Highest water level
- How many regions in danger

### Region Cards (3 regions)
- Water level gauge (color-coded)
- Current risk features
- Status badge (OK/DANGER)

### Charts
- Water levels over time
- Rain rates over time

### Alerts
- Recent water level alerts
- Dismissible list

### Events
- All received events
- Searchable timeline

## 5️⃣ Deploy to Vercel (1 minute)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel deploy --prod

# Add environment variable
vercel env add NEXT_PUBLIC_SPADE_BACKEND_URL
# Enter your backend URL

# Deploy with the new variable
vercel deploy --prod
```

Dashboard is now live! 🚀

Get the URL from the deployment output, e.g.:
```
https://spade-dashboard.vercel.app
```

Update your backend URL:
```python
FRONTEND_URL = "https://spade-dashboard.vercel.app"
```

## 6️⃣ Common Tasks

### Check Connection
Open browser DevTools (F12):
- Console: Look for errors
- Network: Should see `/api/spade/events` requests

### Add Custom Colors
Edit `components/spade/water-level-chart.tsx`:
```tsx
<Line dataKey="region_0" stroke="#YOUR_COLOR" />
```

### Change Polling Interval
Edit `hooks/use-event-stream.ts`:
```typescript
const pollInterval = 5000; // 5 seconds instead of 2
```

### Debug Events
Check what's being received:
```bash
curl http://localhost:3000/api/spade/events/latest | jq
```

## 📚 Documentation

- **Setup & Config**: [SPADE_SETUP.md](./SPADE_SETUP.md)
- **Backend Integration**: [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
- **Deployment**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Full Docs**: [README_SPADE.md](./README_SPADE.md)
- **Project Overview**: [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)

## 🎯 Next Steps

1. **Connect your backend** (above)
2. **Send test events** (use test script)
3. **Watch dashboard update** ✨
4. **Customize if needed** (colors, intervals, etc)
5. **Deploy to production** (Vercel)

## ❓ Troubleshooting

### No events appearing?
1. Check backend URL: `FRONTEND_URL` in your code
2. Test: `curl -X POST http://localhost:3000/api/spade/events -H "Content-Type: application/json" -d '{"type":"SIMULATION_START","timestamp":"2024-01-15T10:00:00Z","source":"Test","message":"Test","data":{}}'`
3. Check browser console for errors

### Dashboard won't load?
1. Start server: `npm run dev`
2. Go to: `http://localhost:3000/dashboard`
3. Check terminal for build errors

### Events not updating?
1. Check event format matches specification
2. Verify all required fields are present
3. Use test script to validate: `npx ts-node scripts/test-events.ts`

### Deploy fails?
1. Run: `npm run build` locally to test
2. Check Vercel logs: `vercel logs <project>`
3. Verify environment variables are set

## 🎨 Dashboard Preview

```
┌─────────────────────────────────────────────────────────────────┐
│ Smart Disaster Response — Flood Risk (SPADE)                    │
│ Client–Server + Parameter Server + P2P + Realtime Sensors       │
│                                           ● Running    Connected │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Global Accuracy: 84.7%  │ Alerts: 3  │ Max Level: 4.2m │ Danger: 1 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                           Region Topology                       │
│                      R0 ─── R1 ─── R2                          │
│                     (OK)  (OK)  (DANGER)                        │
├──────────────────────────────────────────────────────────────────┤
│                   Region 0              Region 1              Region 2       │
│ ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│ │ Water: 2.5m    │  │ Water: 2.8m    │  │ Water: 4.2m    │ │
│ │ Status: OK     │  │ Status: OK     │  │ Status: DANGER │ │
│ │ Rain: 1.2mm/h  │  │ Rain: 0.8mm/h  │  │ Rain: 3.5mm/h  │ │
│ └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├──────────────────────────────────────────────────────────────────┤
│ Water Levels Chart         │  Rain Rate Chart                     │
│ ┌────────────────────────┐  ┌────────────────────────────────┐   │
│ │                    ╱╲╱  │  │                        ╭╮      │   │
│ │                  ╱      │  │                      ╭╯ ╰╮    │   │
│ │────────────     ╱       │  │                    ╭╯   ╰─╮  │   │
│ │ - - - - - -    ╱        │  │  ╭────────────────╯       ╰╮ │   │
│ │            ────         │  │ ╱                          ╰─│   │
│ └────────────────────────┘  └────────────────────────────────┘   │
├──────────────────────────────────────────────────────────────────┤
│ Alerts (3)                  │  Event Timeline (last 50)           │
│ ┌────────────────────────┐  ├─────────────────────────────────────┤
│ ⚠️ ALERT R2 4.15m       │  10:30:45  WATER_LEVEL_ALERT  R2       │
│    1 minute ago         │  10:30:42  WATER_LEVEL_UPDATE WaterSensor
│                        │  10:30:40  RISK_STREAM_UPDATE RiskStream
│ ✓ CLEAR R1 3.9m        │  10:30:38  WATER_LEVEL_UPDATE WaterSensor
│    2 minutes ago       │  10:30:35  RISK_STREAM_UPDATE RiskStream
│                        │  10:30:33  WATER_LEVEL_UPDATE WaterSensor
└────────────────────────┘  └─────────────────────────────────────┘
```

## 💡 Tips & Tricks

- **Dark mode**: Browser/OS settings apply automatically
- **Mobile**: Fully responsive, try on phone!
- **Offline fallback**: Polling continues if SSE fails
- **Auto-scroll**: Events table scrolls to newest
- **Color coding**: Type-based colors in event timeline

---

**Need help?** Check [README_SPADE.md](./README_SPADE.md) for comprehensive docs.

**Let's go!** 🚀 Start with `npm run dev`
