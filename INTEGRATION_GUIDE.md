# SPADE Dashboard - Backend Integration Guide

This guide explains how to integrate your Python SPADE backend with the Next.js dashboard.

## Quick Setup

### 1. Configure Backend URL

In your Python SPADE backend, update the frontend URL:

```python
# agents_spade_connected.py

FRONTEND_URL = "http://localhost:3000"  # Development
# or
FRONTEND_URL = "https://your-domain.vercel.app"  # Production
```

### 2. Send Events

The dashboard expects events via HTTP POST to `/api/spade/events`:

```python
import requests
from datetime import datetime

def send_event(event_type, data=None, source=None, message=None):
    """Send event to dashboard"""
    payload = {
        "type": event_type,
        "data": data or {},
        "timestamp": datetime.now().isoformat(),
        "source": source or "Backend",
        "message": message or event_type,
    }
    try:
        requests.post(
            f"{FRONTEND_URL}/api/spade/events",
            json=payload,
            timeout=5
        )
    except Exception as e:
        print(f"Failed to send event: {e}")
```

### 3. Example Integration Points

#### Simulation Lifecycle

```python
class SimulationManager:
    def start(self):
        send_event(
            event_type="SIMULATION_START",
            data={"n_regions": 3},
            source="System",
            message="Simulation started"
        )
    
    def end(self):
        send_event(
            event_type="SIMULATION_END",
            source="System",
            message="Simulation completed"
        )
```

#### Risk Stream Agent

```python
class RiskStreamAgent(Agent):
    async def setup(self):
        send_event(
            event_type="RISK_STREAM_START",
            source="RiskStream",
            message="Agent initialized"
        )
        self.add_behaviour(self.RealtimeLoop())
    
    async def push_updates(self):
        """Called periodically to push risk features"""
        send_event(
            event_type="RISK_STREAM_UPDATE",
            data={
                "regions": {
                    "0": {
                        "rain_mm_h": self.state[0].rain_mm_h,
                        "soil_moisture": self.state[0].soil_moisture,
                        "river_flow": self.state[0].river_flow,
                        "river_speed": self.state[0].river_speed,
                    },
                    "1": { /* ... */ },
                    "2": { /* ... */ }
                }
            },
            source="RiskStream"
        )
```

#### Water Level Agent

```python
class SensorWaterLevelAgent(Agent):
    async def setup(self):
        send_event(
            event_type="WATER_SENSOR_START",
            source="WaterSensor",
            message="Agent initialized"
        )
    
    async def push_levels(self):
        """Called periodically to push water levels"""
        send_event(
            event_type="WATER_LEVEL_UPDATE",
            data={
                "levels": {
                    "0": self.water_level[0],
                    "1": self.water_level[1],
                    "2": self.water_level[2],
                },
                "threshold": WATER_LEVEL_THRESHOLD
            },
            source="WaterSensor"
        )
    
    async def handle_alert(self, region_id, water_level):
        """Send alert when threshold exceeded"""
        send_event(
            event_type="WATER_LEVEL_ALERT",
            data={
                "region_id": region_id,
                "water_level": float(water_level),
                "threshold": WATER_LEVEL_THRESHOLD
            },
            source="WaterSensor",
            message=f"ALERT R{region_id} wl={water_level:.2f}"
        )
    
    async def handle_clear(self, region_id, water_level):
        """Send clear when back below threshold"""
        send_event(
            event_type="WATER_LEVEL_CLEAR",
            data={
                "region_id": region_id,
                "water_level": float(water_level),
                "threshold": WATER_LEVEL_THRESHOLD
            },
            source="WaterSensor",
            message=f"CLEAR R{region_id} wl={water_level:.2f}"
        )
```

#### Coordinator Emergency Agent (Parameter Server)

```python
class CoordinatorEmergencyAgent(Agent):
    async def setup(self):
        send_event(
            event_type="CEA_START",
            source="CEA",
            message="Coordinator started"
        )
    
    async def on_aggregation_start(self):
        send_event(
            event_type="AGGREGATION_START",
            data={"n_models": self.expected_lpas},
            source="CEA"
        )
    
    async def on_aggregation_complete(self, accuracy):
        send_event(
            event_type="AGGREGATION_COMPLETE",
            data={"accuracy": float(accuracy)},
            source="CEA"
        )
    
    async def on_model_ready(self, accuracy, report):
        """Called when global model is ready"""
        send_event(
            event_type="GLOBAL_MODEL_READY",
            data={
                "accuracy": float(accuracy),
                "report": report  # optional detailed metrics
            },
            source="CEA",
            message=f"Global model ready - Accuracy: {accuracy:.1%}"
        )
```

#### Learning Agent (LPA)

```python
class LocalPredictionAgent(Agent):
    async def train(self):
        send_event(
            event_type="TRAINING_START",
            source=f"Region{self.region_id}",
            message=f"Training started for Region {self.region_id}"
        )
        
        # ... training code ...
        
        send_event(
            event_type="TRAINING_COMPLETE",
            data={"accuracy": float(accuracy)},
            source=f"Region{self.region_id}",
            message=f"Training complete - Accuracy: {accuracy:.1%}"
        )
    
    async def send_params_to_cea(self, coef, intercept):
        send_event(
            event_type="PARAMS_SENT",
            data={
                "region_id": self.region_id,
                "model_type": "logistic_regression"
            },
            source=f"Region{self.region_id}",
            message=f"Parameters sent to CEA"
        )
```

## Event Format Reference

All events must follow this structure:

```python
{
    "type": "EVENT_TYPE",           # Required: string
    "timestamp": "ISO_8601",         # Required: datetime.now().isoformat()
    "source": "AgentName",           # Required: string
    "message": "Human readable",     # Required: string
    "data": {                        # Required: dict (can be empty {})
        # Event-specific data
    }
}
```

## Error Handling

Implement graceful error handling in your event sending:

```python
def send_event(event_type, data=None, source=None, message=None):
    """Send event to dashboard with retry logic"""
    payload = {
        "type": event_type,
        "data": data or {},
        "timestamp": datetime.now().isoformat(),
        "source": source or "Backend",
        "message": message or event_type,
    }
    
    max_retries = 3
    retry_delay = 1
    
    for attempt in range(max_retries):
        try:
            response = requests.post(
                f"{FRONTEND_URL}/api/spade/events",
                json=payload,
                timeout=5
            )
            
            if response.status_code == 200:
                return True
            else:
                print(f"Event failed: {response.status_code}")
                
        except requests.exceptions.ConnectionError:
            if attempt < max_retries - 1:
                print(f"Connection error, retrying in {retry_delay}s...")
                time.sleep(retry_delay)
            else:
                print(f"Failed to send event after {max_retries} attempts")
                return False
        
        except Exception as e:
            print(f"Error sending event: {e}")
            return False
    
    return False
```

## Network Considerations

### Development (localhost)
```python
FRONTEND_URL = "http://localhost:3000"
```

### Production (Vercel)
```python
FRONTEND_URL = "https://your-app.vercel.app"
```

### Behind Proxy/NAT
If backend is behind a proxy, ensure:
1. Proxy allows outbound HTTP/HTTPS
2. DNS resolution works for frontend domain
3. Backend has network access to frontend

## Testing

### Using Test Script
```bash
# Terminal 1: Start dashboard
npm run dev

# Terminal 2: Generate test events
npx ts-node scripts/test-events.ts
```

### Manual Testing with curl
```bash
# Send a test event
curl -X POST http://localhost:3000/api/spade/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "SIMULATION_START",
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.000Z)'",
    "source": "TestScript",
    "message": "Test simulation start",
    "data": {"n_regions": 3}
  }'

# Check if events were received
curl http://localhost:3000/api/spade/events/latest | jq
```

### Monitoring Events
Open browser DevTools → Network tab and filter by `/api/spade/events`:
- POST requests show event submissions
- GET /events/stream shows SSE connection
- GET /events/latest shows polling requests

## Performance Tips

1. **Throttle Updates**: Don't send events faster than 10/second
2. **Batch Operations**: Combine related updates when possible
3. **Compress Payloads**: Keep event data minimal (no full arrays)
4. **Use Async**: Send events asynchronously to not block agent logic
5. **Handle Failures**: Don't crash if dashboard is unavailable

## Debugging

### Check Dashboard Connectivity
```python
import requests

def test_frontend_connection():
    try:
        response = requests.get(f"{FRONTEND_URL}/api/spade/events/latest", timeout=5)
        if response.status_code == 200:
            print("✅ Frontend is reachable")
            return True
    except Exception as e:
        print(f"❌ Cannot reach frontend: {e}")
        return False
```

### Log Events Locally
```python
import json

def send_event(event_type, data=None, source=None, message=None):
    payload = {
        "type": event_type,
        "data": data or {},
        "timestamp": datetime.now().isoformat(),
        "source": source or "Backend",
        "message": message or event_type,
    }
    
    # Log locally first
    print(f"[EVENT] {json.dumps(payload, indent=2)}")
    
    # Then send to frontend
    try:
        requests.post(
            f"{FRONTEND_URL}/api/spade/events",
            json=payload,
            timeout=5
        )
    except Exception as e:
        print(f"[ERROR] {e}")
```

## Common Issues

### Issue: Events not appearing in dashboard

**Solution:**
1. Verify `FRONTEND_URL` is correct
2. Check firewall/NAT allows outbound connections
3. Test with curl: `curl http://localhost:3000/api/spade/events/latest`
4. Check browser console for errors

### Issue: High latency between event and dashboard

**Solution:**
1. Use SSE for push instead of polling
2. Reduce polling interval (min ~1s for fairness)
3. Check network latency: `ping frontend-url`

### Issue: Too many 429 errors (rate limiting)

**Solution:**
1. Reduce event frequency
2. Batch related events together
3. Implement exponential backoff retry

---

For more details, see [README_SPADE.md](./README_SPADE.md) and [SPADE_SETUP.md](./SPADE_SETUP.md)
