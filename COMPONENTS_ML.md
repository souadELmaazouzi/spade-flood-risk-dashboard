# ML & Distributed Components Documentation

This document details the 4 new components added for complete SPADE dashboard coverage.

## Overview

The dashboard now includes full visualization of all backend systems:

```
SPADE Dashboard
├── Sensor & Risk Monitoring (WaterLevelChart, RiskChart)
├── Regional Status (RegionCards, Alerts)
├── ML Pipeline
│   ├── TrainingProgress (LPA - Local Parametric Agents)
│   └── ParameterServer (CEA - Coordinator Emergency Agent)
├── Network Communication
│   ├── P2PCommunication (Neighbor-to-neighbor messages)
│   └── DataFlow (Client-Server metrics)
└── System Health (KPI Cards, Events Table)
```

---

## 1. TrainingProgress Component

**Location**: `components/spade/training-progress.tsx`

### Purpose
Visualizes local ML model training progress for each region (LPA agents).

### Props
```typescript
interface TrainingProgressProps {
  trainingSessions: Array<{
    regionId: number;
    status: 'idle' | 'training' | 'complete';
    progress: number;        // 0-100
    accuracy?: number;       // Final accuracy %
    startTime?: string;
    endTime?: string;
  }>;
}
```

### Events That Trigger Updates
- `TRAINING_START`: { region_id: number }
- `TRAINING_COMPLETE`: { region_id: number, accuracy: number }

### Features
- Status badges (Idle, Training, Complete)
- Progress bars per region
- Accuracy display when complete
- Active training counter

### Example Event
```json
{
  "type": "TRAINING_START",
  "timestamp": "2025-02-08T10:30:00Z",
  "source": "Region0",
  "data": { "region_id": 0 }
}
```

---

## 2. ParameterServer Component

**Location**: `components/spade/parameter-server.tsx`

### Purpose
Shows federated learning aggregation progress from the CEA (Parameter Server).

### Props
```typescript
interface ParameterServerProps {
  ceaStatus: {
    status: 'idle' | 'collecting' | 'aggregating' | 'ready';
    paramsReceived: number;      // Count of received parameters
    totalParams: number;         // Expected count
    aggregationProgress: number; // 0-100
    lastUpdate?: string;         // ISO timestamp
    modelAccuracy?: number;      // Global accuracy
    updateCount: number;         // Total aggregation rounds
  };
}
```

### Events That Trigger Updates
- `PARAMS_RECEIVED`: { count?: number }
- `AGGREGATION_COMPLETE`: { accuracy?: number }
- `GLOBAL_MODEL_READY`: { accuracy: number }

### Features
- Parameter collection progress
- Aggregation progress bar
- Global model accuracy display
- Model update counter
- Last update timestamp

### Example Events
```json
{
  "type": "PARAMS_RECEIVED",
  "timestamp": "2025-02-08T10:30:15Z",
  "source": "CEA",
  "data": { "count": 1 }
}

{
  "type": "AGGREGATION_COMPLETE",
  "timestamp": "2025-02-08T10:30:45Z",
  "source": "CEA",
  "data": { "accuracy": 0.847 }
}
```

---

## 3. P2PCommunication Component

**Location**: `components/spade/p2p-communication.tsx`

### Purpose
Displays P2P neighbor-to-neighbor messages in the distributed network.

### Props
```typescript
interface P2PCommunicationProps {
  messages: Array<{
    id: string;
    from: number;           // Sender region
    to: number;             // Receiver region
    type: 'ALERT' | 'DATA' | 'ACK';
    timestamp: string;      // ISO timestamp
    severity?: 'info' | 'warning' | 'critical';
    message: string;
  }>;
  maxVisible?: number;      // Default: 8
}
```

### Events That Trigger Updates
- `NEIGHBOR_ALERT_RECEIVED`: { from_region: number, to_region: number, message: string }
- `NEIGHBOR_ALERT`: (backward compatible)

### Features
- Message type icons (Alert, Data, ACK)
- Severity color coding
- Region routing display (FROM → TO)
- Message content and timestamps
- Auto-scrolling with max 8 visible items
- Alert/Data counters

### Example Event
```json
{
  "type": "NEIGHBOR_ALERT_RECEIVED",
  "timestamp": "2025-02-08T10:30:30Z",
  "source": "P2P",
  "data": {
    "from_region": 1,
    "to_region": 0,
    "message": "Critical water level detected - prepare mitigation"
  }
}
```

---

## 4. DataFlow Component

**Location**: `components/spade/data-flow.tsx`

### Purpose
Tracks client-server data exchange metrics and communication health.

### Props
```typescript
interface DataFlowProps {
  metrics: {
    requestCount: number;          // Total requests sent
    responseCount: number;         // Total responses received
    averageLatency: number;        // milliseconds
    totalDataTransferred: number;  // in KB
    activeConnections: number;     // Currently active
  };
}
```

### Events That Trigger Updates
- `DATA_REQUEST`: { from_region?: number, to_region?: number }
  - Increments requestCount
  - Increments activeConnections

- `DATA_RESPONSE`: { size_kb?: number }
  - Increments responseCount
  - Adds to totalDataTransferred
  - Decrements averageLatency

### Features
- Request/Response counters
- Success rate calculation
- Average latency display
- Total data transferred (auto-converts KB to MB)
- Active connections counter
- Grid layout with key metrics

### Example Events
```json
{
  "type": "DATA_REQUEST",
  "timestamp": "2025-02-08T10:30:20Z",
  "source": "DataSync",
  "data": {
    "from_region": 0,
    "to_region": 2
  }
}

{
  "type": "DATA_RESPONSE",
  "timestamp": "2025-02-08T10:30:21Z",
  "source": "DataSync",
  "data": {
    "size_kb": 150
  }
}
```

---

## State Management

All components are driven by dashboard state, updated in real-time from events:

```typescript
// Training state
const [trainingSessions, setTrainingSessions] = useState<TrainingStatus[]>([...]);

// Parameter Server state
const [ceaStatus, setCeaStatus] = useState({
  status: 'idle',
  paramsReceived: 0,
  totalParams: 3,
  aggregationProgress: 0,
  updateCount: 0,
  // ...
});

// P2P messages
const [p2pMessages, setP2PMessages] = useState<P2PMessage[]>([]);

// Data flow metrics
const [dataFlowMetrics, setDataFlowMetrics] = useState({
  requestCount: 0,
  responseCount: 0,
  averageLatency: 0,
  totalDataTransferred: 0,
  activeConnections: 0,
});
```

---

## Event Processing Pipeline

In `app/dashboard/page.tsx`, events are processed in the `useEffect` hook:

```typescript
useEffect(() => {
  events.forEach((event) => {
    switch (event.type) {
      case 'TRAINING_START':
        setTrainingSessions(prev => 
          prev.map(s => s.regionId === data.region_id 
            ? { ...s, status: 'training', progress: 0 }
            : s
          )
        );
        break;

      case 'PARAMS_RECEIVED':
        setCeaStatus(prev => ({
          ...prev,
          paramsReceived: prev.paramsReceived + (data.count || 1),
          status: prev.paramsReceived >= prev.totalParams ? 'aggregating' : 'collecting',
        }));
        break;

      case 'NEIGHBOR_ALERT_RECEIVED':
        setP2PMessages(prev => [...prev, { ...message }]);
        break;

      case 'DATA_REQUEST':
        setDataFlowMetrics(prev => ({
          ...prev,
          requestCount: prev.requestCount + 1,
        }));
        break;
      // ...
    }
  });
}, [events]);
```

---

## Backend Integration

Your Python backend sends these events via:

```python
import requests

BASE_URL = "http://localhost:3000"

# Training event
requests.post(f"{BASE_URL}/api/spade/events", json={
    "type": "TRAINING_START",
    "timestamp": datetime.now().isoformat(),
    "source": "Region0",
    "message": "Training started",
    "data": {"region_id": 0}
})

# P2P communication
requests.post(f"{BASE_URL}/api/spade/events", json={
    "type": "NEIGHBOR_ALERT_RECEIVED",
    "timestamp": datetime.now().isoformat(),
    "source": "P2P",
    "message": "Alert from neighbor",
    "data": {
        "from_region": 1,
        "to_region": 0,
        "message": "Critical water level detected"
    }
})

# Data exchange
requests.post(f"{BASE_URL}/api/spade/events", json={
    "type": "DATA_RESPONSE",
    "timestamp": datetime.now().isoformat(),
    "source": "DataSync",
    "message": "Data sent",
    "data": {"size_kb": 150}
})
```

---

## Testing

Use the included test script to verify all components:

```bash
npx ts-node scripts/test-events.ts
```

This sends a complete simulation with:
- Training events for all 3 regions
- Parameter aggregation
- P2P neighbor alerts
- Data request/response exchanges

---

## Styling & Theming

All components use Tailwind CSS with color-coded status:

- **Training**: Blue (`text-blue-400`, `border-blue-400`)
- **Parameter Server**: Purple (`text-purple-400`, `border-purple-400`)
- **P2P**: Pink (`text-pink-400`, `border-pink-400`)
- **Data Flow**: Cyan (`text-cyan-400`, `border-cyan-400`)

Severity levels use:
- Critical: Red
- Warning: Yellow
- Info: Blue

---

## Coverage Summary

### Before (Backend → Frontend)
```
Backend Events → KPI Cards, Alerts, Charts
```

### After (Complete Coverage)
```
Backend Events → All Systems Visualized
├── Water Sensors → Charts + Region Cards + Alerts
├── Risk Stream → Risk Chart
├── LPA Agents → Training Progress
├── CEA (Parameter Server) → Parameter Server Component
├── P2P Network → P2P Communication Component
└── Data Exchange → Data Flow Metrics
```

Now your frontend has **100% visualization coverage** of all SPADE systems! 🎯
