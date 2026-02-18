/**
 * Test script to simulate backend events
 * Run with: node scripts/test-events.ts (after building with TypeScript compilation)
 * or directly with: npx ts-node scripts/test-events.ts
 */

interface TestEvent {
  type: string;
  data?: Record<string, unknown>;
  source?: string;
  message?: string;
}

const FRONTEND_URL = 'http://localhost:3000';

async function sendEvent(event: TestEvent) {
  try {
    const payload = {
      type: event.type,
      data: event.data || {},
      timestamp: new Date().toISOString(),
      source: event.source || 'TestScript',
      message: event.message || event.type,
    };

    const response = await fetch(`${FRONTEND_URL}/api/spade/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      console.log(`✅ Sent: ${event.type}`);
    } else {
      console.error(`❌ Failed: ${event.type}`, response.status);
    }
  } catch (error) {
    console.error(`❌ Error: ${event.type}`, error);
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runSimulation() {
  console.log('🚀 Starting SPADE simulation test...\n');

  // Simulation start
  await sendEvent({
    type: 'SIMULATION_START',
    data: { n_regions: 3 },
    source: 'System',
    message: 'Simulation started with 3 regions',
  });

  await sleep(500);

  // Agent starts
  await sendEvent({
    type: 'RISK_STREAM_START',
    source: 'RiskStream',
    message: 'RiskStreamAgent started',
  });

  await sendEvent({
    type: 'WATER_SENSOR_START',
    source: 'WaterSensor',
    message: 'SensorWaterLevelAgent started',
  });

  await sendEvent({
    type: 'CEA_START',
    source: 'CEA',
    message: 'CoordinatorEmergencyAgent started',
  });

  await sleep(1000);

  // Simulate continuous updates
  for (let i = 0; i < 5; i++) {
    // Risk stream updates
    await sendEvent({
      type: 'RISK_STREAM_UPDATE',
      data: {
        regions: {
          '0': {
            rain_mm_h: 0.5 + Math.random() * 3,
            soil_moisture: 0.25 + Math.random() * 0.3,
            river_flow: 50 + Math.random() * 40,
            river_speed: 0.7 + Math.random() * 0.5,
          },
          '1': {
            rain_mm_h: 0.3 + Math.random() * 2,
            soil_moisture: 0.2 + Math.random() * 0.2,
            river_flow: 45 + Math.random() * 35,
            river_speed: 0.6 + Math.random() * 0.4,
          },
          '2': {
            rain_mm_h: 1.0 + Math.random() * 4,
            soil_moisture: 0.35 + Math.random() * 0.35,
            river_flow: 60 + Math.random() * 50,
            river_speed: 0.8 + Math.random() * 0.6,
          },
        },
      },
      source: 'RiskStream',
    });

    // Water level updates
    await sendEvent({
      type: 'WATER_LEVEL_UPDATE',
      data: {
        levels: {
          '0': 2.0 + Math.random() * 1.5,
          '1': 1.8 + Math.random() * 1.2,
          '2': 3.5 + Math.random() * 1.8,
        },
        threshold: 4.0,
      },
      source: 'WaterSensor',
    });

    await sleep(2000);
  }

  // Simulate an alert
  await sendEvent({
    type: 'WATER_LEVEL_ALERT',
    data: {
      region_id: 2,
      water_level: 4.15,
      threshold: 4.0,
    },
    source: 'WaterSensor',
    message: 'ALERTE R2 wl=4.15',
  });

  await sleep(3000);

  // Clear alert
  await sendEvent({
    type: 'WATER_LEVEL_CLEAR',
    data: {
      region_id: 2,
      water_level: 3.85,
      threshold: 4.0,
    },
    source: 'WaterSensor',
    message: 'CLEAR R2 wl=3.85',
  });

  await sleep(1000);

  // Training events
  await sendEvent({
    type: 'TRAINING_START',
    source: 'Region0',
    message: 'Training started for Region 0',
  });

  await sleep(2000);

  await sendEvent({
    type: 'TRAINING_COMPLETE',
    data: { accuracy: 0.82 },
    source: 'Region0',
    message: 'Training complete - Accuracy: 0.82',
  });

  // Aggregation
  await sendEvent({
    type: 'AGGREGATION_START',
    data: { n_models: 3 },
    source: 'CEA',
  });

  await sleep(1000);

  await sendEvent({
    type: 'AGGREGATION_COMPLETE',
    data: { accuracy: 0.81 },
    source: 'CEA',
  });

  await sendEvent({
    type: 'GLOBAL_MODEL_READY',
    data: { accuracy: 0.847 },
    source: 'CEA',
    message: 'Global model ready with 84.7% accuracy',
  });

  await sleep(1000);

  // P2P Neighbor Communication
  await sendEvent({
    type: 'NEIGHBOR_ALERT_RECEIVED',
    data: {
      from_region: 1,
      to_region: 0,
      message: 'Region 1 water level critical - prepare mitigation',
    },
    source: 'P2P',
    message: 'Neighbor alert from Region 1 to Region 0',
  });

  await sleep(500);

  // Data exchange
  await sendEvent({
    type: 'DATA_REQUEST',
    data: {
      from_region: 0,
      to_region: 2,
    },
    source: 'DataSync',
    message: 'Region 0 requesting data from Region 2',
  });

  await sleep(800);

  await sendEvent({
    type: 'DATA_RESPONSE',
    data: {
      from_region: 2,
      to_region: 0,
      size_kb: 150,
    },
    source: 'DataSync',
    message: 'Region 2 sent response (150 KB)',
  });

  await sleep(1000);

  // Training for other regions
  for (let rid = 1; rid <= 2; rid++) {
    await sendEvent({
      type: 'TRAINING_START',
      data: { region_id: rid },
      source: `Region${rid}`,
      message: `Training started for Region ${rid}`,
    });

    await sleep(1500);

    await sendEvent({
      type: 'TRAINING_COMPLETE',
      data: {
        region_id: rid,
        accuracy: 0.75 + Math.random() * 0.15,
      },
      source: `Region${rid}`,
      message: `Training complete - Accuracy: ${(0.75 + Math.random() * 0.15).toFixed(2)}`,
    });

    await sleep(800);
  }

  // Parameter aggregation
  await sendEvent({
    type: 'PARAMS_RECEIVED',
    data: { count: 3 },
    source: 'CEA',
    message: 'Parameters received from all regions',
  });

  await sleep(1500);

  await sendEvent({
    type: 'AGGREGATION_COMPLETE',
    data: { accuracy: 0.81 },
    source: 'CEA',
    message: 'Model aggregation complete',
  });

  await sleep(1000);

  // Simulation end
  await sendEvent({
    type: 'SIMULATION_END',
    source: 'System',
    message: 'Simulation completed',
  });

  console.log('\n✅ Test simulation complete!');
}

runSimulation().catch(console.error);
