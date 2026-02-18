/**
 * Event schema validation and types for SPADE events
 */

export interface SpadeEventPayload {
  type: string;
  timestamp: string; // ISO 8601
  source: string;
  message: string;
  data: Record<string, unknown>;
}

// Specific event types
export namespace Events {
  export interface SimulationStart {
    n_regions: number;
  }

  export interface RiskStreamUpdate {
    regions: Record<string, {
      rain_mm_h: number;
      soil_moisture: number;
      river_flow: number;
      river_speed: number;
    }>;
  }

  export interface WaterLevelUpdate {
    levels: Record<string, number>;
    threshold: number;
  }

  export interface WaterLevelAlert {
    region_id: number;
    water_level: number;
    threshold: number;
  }

  export interface WaterLevelClear {
    region_id: number;
    water_level: number;
    threshold: number;
  }

  export interface GlobalModelReady {
    accuracy: number;
    report?: Record<string, unknown>;
  }

  export interface TrainingComplete {
    accuracy: number;
  }

  export interface AggregationStart {
    n_models: number;
  }

  export interface AggregationComplete {
    accuracy: number;
  }
}

/**
 * Validate event payload structure
 */
export function validateEvent(payload: unknown): payload is SpadeEventPayload {
  if (typeof payload !== 'object' || payload === null) return false;

  const obj = payload as Record<string, unknown>;

  return (
    typeof obj.type === 'string' &&
    typeof obj.timestamp === 'string' &&
    typeof obj.source === 'string' &&
    typeof obj.message === 'string' &&
    typeof obj.data === 'object'
  );
}

/**
 * Validate specific event data based on type
 */
export function validateEventData(
  type: string,
  data: unknown
): data is Record<string, unknown> {
  if (typeof data !== 'object' || data === null) return false;

  const obj = data as Record<string, unknown>;

  switch (type) {
    case 'SIMULATION_START':
      return typeof obj.n_regions === 'number' && obj.n_regions > 0;

    case 'RISK_STREAM_UPDATE': {
      if (!obj.regions || typeof obj.regions !== 'object') return false;
      const regions = obj.regions as Record<string, unknown>;
      return Object.values(regions).every((region) => {
        const r = region as Record<string, unknown>;
        return (
          typeof r.rain_mm_h === 'number' &&
          typeof r.soil_moisture === 'number' &&
          typeof r.river_flow === 'number' &&
          typeof r.river_speed === 'number'
        );
      });
    }

    case 'WATER_LEVEL_UPDATE': {
      if (!obj.levels || typeof obj.levels !== 'object') return false;
      if (typeof obj.threshold !== 'number') return false;
      return Object.values(obj.levels as Record<string, unknown>).every(
        (v) => typeof v === 'number'
      );
    }

    case 'WATER_LEVEL_ALERT':
    case 'WATER_LEVEL_CLEAR': {
      return (
        typeof obj.region_id === 'number' &&
        typeof obj.water_level === 'number' &&
        typeof obj.threshold === 'number'
      );
    }

    case 'GLOBAL_MODEL_READY': {
      return typeof obj.accuracy === 'number' && obj.accuracy >= 0 && obj.accuracy <= 1;
    }

    case 'TRAINING_COMPLETE':
    case 'AGGREGATION_COMPLETE': {
      return typeof obj.accuracy === 'number' && obj.accuracy >= 0 && obj.accuracy <= 1;
    }

    case 'AGGREGATION_START': {
      return typeof obj.n_models === 'number' && obj.n_models > 0;
    }

    // These events may have no data or just messages
    case 'SIMULATION_END':
    case 'RISK_STREAM_START':
    case 'WATER_SENSOR_START':
    case 'CEA_START':
    case 'TRAINING_START':
      return true;

    // Unknown events are allowed but data isn't validated
    default:
      return true;
  }
}

/**
 * Format event for logging/debugging
 */
export function formatEventForLog(event: SpadeEventPayload): string {
  const timestamp = new Date(event.timestamp).toLocaleTimeString();
  return `[${timestamp}] ${event.type} (${event.source}): ${event.message}`;
}

/**
 * Get expected data keys for an event type
 */
export function getExpectedDataKeys(eventType: string): string[] {
  const expectations: Record<string, string[]> = {
    SIMULATION_START: ['n_regions'],
    RISK_STREAM_UPDATE: ['regions'],
    WATER_LEVEL_UPDATE: ['levels', 'threshold'],
    WATER_LEVEL_ALERT: ['region_id', 'water_level', 'threshold'],
    WATER_LEVEL_CLEAR: ['region_id', 'water_level', 'threshold'],
    WATER_LEVEL_ALERT_RECEIVED: ['to_region', 'from_region', 'water_level', 'threshold'],
    GLOBAL_MODEL_READY: ['accuracy'],
    TRAINING_COMPLETE: ['accuracy'],
    AGGREGATION_COMPLETE: ['accuracy'],
    AGGREGATION_START: ['n_models'],
  };

  return expectations[eventType] || [];
}

/**
 * Validate timestamp is recent (within 5 minutes)
 */
export function isTimestampRecent(timestamp: string): boolean {
  try {
    const eventTime = new Date(timestamp).getTime();
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000;

    return Math.abs(now - eventTime) < fiveMinutes;
  } catch {
    return false;
  }
}

/**
 * Extract numeric region IDs from data
 */
export function getRegionIds(data: Record<string, unknown>): number[] {
  const ids = new Set<number>();

  if (data.region_id && typeof data.region_id === 'number') {
    ids.add(data.region_id);
  }

  if (data.to_region && typeof data.to_region === 'number') {
    ids.add(data.to_region);
  }

  if (data.from_region && typeof data.from_region === 'number') {
    ids.add(data.from_region);
  }

  if (data.regions && typeof data.regions === 'object') {
    Object.keys(data.regions).forEach((key) => {
      const rid = parseInt(key);
      if (!isNaN(rid)) ids.add(rid);
    });
  }

  return Array.from(ids).sort((a, b) => a - b);
}
