'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useEventStream, type SpadeEvent } from '@/hooks/use-event-stream';

import { KPICards } from '@/components/spade/kpi-cards';
import { RegionCard } from '@/components/spade/region-card';
import { WaterLevelChart } from '@/components/spade/water-level-chart';
import { RiskChart } from '@/components/spade/risk-chart';
import { AlertsPanel } from '@/components/spade/alerts-panel';
import { EventsTable } from '@/components/spade/events-table';
import { NeighborDiagram } from '@/components/spade/neighbor-diagram';
import { TrainingProgress } from '@/components/spade/training-progress';
import { ParameterServer } from '@/components/spade/parameter-server';
import { P2PCommunication } from '@/components/spade/p2p-communication';
import { DataFlow } from '@/components/spade/data-flow';

import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff } from 'lucide-react';
import { format } from 'date-fns';

interface RegionState {
  waterLevel: number;
  mlProba?: number; // ✅ NEW
  features: {
    rain_mm_h: number;
    soil_moisture: number;
    river_flow: number;
    river_speed: number;
  };
  isDanger: boolean;
}

interface DashboardAlert {
  id: string;
  type: 'ALERT' | 'CLEAR';
  regionId: number;
  waterLevel: number;
  threshold: number;
  timestamp: string;
}

const NEIGHBORS = { 0: [1], 1: [0, 2], 2: [1] };
const WATER_THRESHOLD = 4.0;
const MAX_CHART_POINTS = 120;

const initialRegions: Record<number, RegionState> = {
  0: {
    waterLevel: 1.5,
    mlProba: 0,
    features: { rain_mm_h: 0, soil_moisture: 0.25, river_flow: 50, river_speed: 0.7 },
    isDanger: false,
  },
  1: {
    waterLevel: 1.5,
    mlProba: 0,
    features: { rain_mm_h: 0, soil_moisture: 0.25, river_flow: 50, river_speed: 0.7 },
    isDanger: false,
  },
  2: {
    waterLevel: 1.5,
    mlProba: 0,
    features: { rain_mm_h: 0, soil_moisture: 0.25, river_flow: 50, river_speed: 0.7 },
    isDanger: false,
  },
};

export default function DashboardPage() {
  const { events, isConnected, error } = useEventStream();

  const [simulationRunning, setSimulationRunning] = useState(false);
  const [globalAccuracy, setGlobalAccuracy] = useState<number | null>(null);
  const [waterThreshold, setWaterThreshold] = useState(WATER_THRESHOLD);

  const [trainingSessions, setTrainingSessions] = useState<
    Array<{ regionId: number; status: 'idle' | 'training' | 'complete'; progress: number; accuracy?: number }>
  >([
    { regionId: 0, status: 'idle', progress: 0 },
    { regionId: 1, status: 'idle', progress: 0 },
    { regionId: 2, status: 'idle', progress: 0 },
  ]);

  const [ceaStatus, setCeaStatus] = useState({
    status: 'idle' as 'idle' | 'collecting' | 'aggregating' | 'ready',
    paramsReceived: 0,
    totalParams: 3,
    aggregationProgress: 0,
    lastUpdate: undefined as string | undefined,
    modelAccuracy: undefined as number | undefined,
    updateCount: 0,
  });

  const [p2pMessages, setP2PMessages] = useState<
    Array<{
      id: string;
      from: number;
      to: number;
      type: 'ALERT' | 'DATA' | 'ACK';
      timestamp: string;
      severity?: 'info' | 'warning' | 'critical';
      message: string;
    }>
  >([]);

  const [dataFlowMetrics, setDataFlowMetrics] = useState({
    requestCount: 0,
    responseCount: 0,
    averageLatency: 0,
    totalDataTransferred: 0,
    activeConnections: 0,
  });

  const [regions, setRegions] = useState<Record<number, RegionState>>(initialRegions);

  const [chartData, setChartData] = useState<
    Array<{ time: string; region_0: number; region_1: number; region_2: number }>
  >([]);

  const [riskChartData, setRiskChartData] = useState<
    Array<{ time: string; region_0: number; region_1: number; region_2: number }>
  >([]);

  const [alerts, setAlerts] = useState<DashboardAlert[]>([]);

  // ✅ Traitement uniquement des nouveaux events
  const lastProcessedIndexRef = useRef(0);

  // ✅ Anti-doublon alerte UI (clé: type+region+timestamp)
  const seenAlertKeyRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const start = lastProcessedIndexRef.current;
    const end = events.length;
    if (end <= start) return;

    const newEvents = events.slice(start, end);
    lastProcessedIndexRef.current = end;

    newEvents.forEach((event) => {
      switch (event.type) {
        case 'SIMULATION_START': {
          setSimulationRunning(true);
          setGlobalAccuracy(null);
          setWaterThreshold(WATER_THRESHOLD);

          setRegions(initialRegions);
          setChartData([]);
          setRiskChartData([]);
          setAlerts([]);
          setP2PMessages([]);
          setDataFlowMetrics({
            requestCount: 0,
            responseCount: 0,
            averageLatency: 0,
            totalDataTransferred: 0,
            activeConnections: 0,
          });
          setTrainingSessions([
            { regionId: 0, status: 'idle', progress: 0 },
            { regionId: 1, status: 'idle', progress: 0 },
            { regionId: 2, status: 'idle', progress: 0 },
          ]);
          setCeaStatus({
            status: 'idle',
            paramsReceived: 0,
            totalParams: 3,
            aggregationProgress: 0,
            lastUpdate: undefined,
            modelAccuracy: undefined,
            updateCount: 0,
          });

          // reset anti-doublon
          seenAlertKeyRef.current = new Set();

          break;
        }

        case 'SIMULATION_END':
          setSimulationRunning(false);
          break;

        case 'RISK_STREAM_UPDATE': {
          const data = event.data as any;

          setRegions((prev) => {
            const updated = { ...prev };
            Object.entries((data.regions || {}) as Record<string, any>).forEach(([ridStr, features]) => {
              const rid = parseInt(ridStr, 10);
              if (rid in updated) {
                updated[rid] = {
                  ...updated[rid],
                  features: {
                    rain_mm_h: Number(features?.rain_mm_h ?? 0),
                    soil_moisture: Number(features?.soil_moisture ?? 0),
                    river_flow: Number(features?.river_flow ?? 0),
                    river_speed: Number(features?.river_speed ?? 0),
                  },
                };
              }
            });
            return updated;
          });

          setRiskChartData((prev) => {
            const point = {
              time: format(new Date(event.timestamp), 'HH:mm:ss'),
              region_0: Number(data.regions?.['0']?.rain_mm_h ?? 0),
              region_1: Number(data.regions?.['1']?.rain_mm_h ?? 0),
              region_2: Number(data.regions?.['2']?.rain_mm_h ?? 0),
            };
            const updated = [...prev, point];
            return updated.length > MAX_CHART_POINTS ? updated.slice(-MAX_CHART_POINTS) : updated;
          });
          break;
        }

        case 'WATER_LEVEL_UPDATE': {
          const data = event.data as { levels: Record<string, number>; threshold: number };

          const thr = Number(data.threshold ?? WATER_THRESHOLD);
          setWaterThreshold(thr);

          setRegions((prev) => {
            const updated = { ...prev };
            Object.entries(data.levels || {}).forEach(([ridStr, level]) => {
              const rid = parseInt(ridStr, 10);
              const wl = Number(level ?? 0);
              if (rid in updated) {
                updated[rid] = {
                  ...updated[rid],
                  waterLevel: wl,
                  isDanger: wl >= thr, // ✅ recalcul
                };
              }
            });
            return updated;
          });

          setChartData((prev) => {
            const point = {
              time: format(new Date(event.timestamp), 'HH:mm:ss'),
              region_0: Number(data.levels?.['0'] ?? 0),
              region_1: Number(data.levels?.['1'] ?? 0),
              region_2: Number(data.levels?.['2'] ?? 0),
            };
            const updated = [...prev, point];
            return updated.length > MAX_CHART_POINTS ? updated.slice(-MAX_CHART_POINTS) : updated;
          });
          break;
        }
        case 'ML_PREDICTION_UPDATE': {
          const data = event.data as any;
        
          const probaMap = data.proba || {}; // { "0":0.2, "1":0.55, "2":0.91 }
        
          setRegions((prev) => {
            const updated = { ...prev };
            Object.entries(probaMap).forEach(([ridStr, p]) => {
              const rid = parseInt(ridStr, 10);
              if (rid in updated) {
                updated[rid] = { ...updated[rid], mlProba: Number(p) };
              }
            });
            return updated;
          });
        
          break;
        }
        
        case 'WATER_LEVEL_ALERT': {
          const data = event.data as any;
          const rid = Number(data.region_id);
          const wl = Number(data.water_level);
          const thr = Number(data.threshold ?? waterThreshold);
          const mlp = typeof data.ml_proba === 'number' ? Number(data.ml_proba) : undefined;

          // ✅ update region danger + mlProba
          setRegions((prev) => ({
            ...prev,
            [rid]: {
              ...prev[rid],
              waterLevel: wl,
              isDanger: true,
              mlProba: mlp ?? prev[rid]?.mlProba,
            },
          }));

          // ✅ anti-doublon UI
          const key = `ALERT_${rid}_${event.timestamp}`;
          if (!seenAlertKeyRef.current.has(key)) {
            seenAlertKeyRef.current.add(key);
            setAlerts((prev) => [
              ...prev,
              {
                id: `alert-${Date.now()}-${Math.random()}`,
                type: 'ALERT',
                regionId: rid,
                waterLevel: wl,
                threshold: thr,
                timestamp: event.timestamp,
              },
            ]);
          }
          break;
        }

        case 'WATER_LEVEL_CLEAR': {
          const data = event.data as any;
          const rid = Number(data.region_id);
          const wl = Number(data.water_level);
          const thr = Number(data.threshold ?? waterThreshold);
          const mlp = typeof data.ml_proba === 'number' ? Number(data.ml_proba) : undefined;

          // ✅ update region clear + keep proba if provided
          setRegions((prev) => ({
            ...prev,
            [rid]: {
              ...prev[rid],
              waterLevel: wl,
              isDanger: wl >= thr ? true : false,
              mlProba: mlp ?? prev[rid]?.mlProba,
            },
          }));

          const key = `CLEAR_${rid}_${event.timestamp}`;
          if (!seenAlertKeyRef.current.has(key)) {
            seenAlertKeyRef.current.add(key);
            setAlerts((prev) => [
              ...prev,
              {
                id: `clear-${Date.now()}-${Math.random()}`,
                type: 'CLEAR',
                regionId: rid,
                waterLevel: wl,
                threshold: thr,
                timestamp: event.timestamp,
              },
            ]);
          }
          break;
        }

        case 'GLOBAL_MODEL_READY': {
          const data = event.data as { accuracy: number };
          setGlobalAccuracy(Number(data.accuracy));
          break;
        }

        case 'TRAINING_START': {
          const data = event.data as { region_id: number };
          setTrainingSessions((prev) =>
            prev.map((s) => (s.regionId === data.region_id ? { ...s, status: 'training', progress: 0 } : s))
          );
          break;
        }

        case 'TRAINING_COMPLETE': {
          const data = event.data as any;
          const rid = Number(data.region_id);

          // backend envoie metrics, pas forcément "accuracy"
          const acc =
            typeof data.accuracy === 'number'
              ? Number(data.accuracy)
              : typeof data.metrics?.accuracy === 'number'
              ? Number(data.metrics.accuracy)
              : undefined;

          setTrainingSessions((prev) =>
            prev.map((s) => (s.regionId === rid ? { ...s, status: 'complete', progress: 100, accuracy: acc } : s))
          );
          break;
        }

        case 'PARAMS_RECEIVED': {
          const data = event.data as { count?: number };
          const c = Number(data.count ?? 1);
          setCeaStatus((prev) => {
            const newCount = prev.paramsReceived + c;
            return {
              ...prev,
              paramsReceived: newCount,
              status: newCount >= prev.totalParams ? 'aggregating' : 'collecting',
              lastUpdate: event.timestamp,
            };
          });
          break;
        }

        case 'AGGREGATION_COMPLETE': {
          const data = event.data as { accuracy?: number };
          setCeaStatus((prev) => ({
            ...prev,
            status: 'ready',
            aggregationProgress: 100,
            modelAccuracy: data.accuracy,
            updateCount: prev.updateCount + 1,
            lastUpdate: event.timestamp,
          }));
          break;
        }

        case 'NEIGHBOR_ALERT_RECEIVED': {
          const data = event.data as { from_region: number; to_region: number; message: string };

          setP2PMessages((prev) => {
            const last = prev[prev.length - 1];
            const isDuplicate =
              last &&
              last.from === data.from_region &&
              last.to === data.to_region &&
              last.type === 'ALERT' &&
              last.message === data.message;

            if (isDuplicate) return prev;

            return [
              ...prev,
              {
                id: `p2p-${Date.now()}-${Math.random()}`,
                from: data.from_region,
                to: data.to_region,
                type: 'ALERT' as const,
                timestamp: event.timestamp,
                severity: 'critical' as const,
                message: data.message,
              },
            ].slice(-50);
          });

          break;
        }

        case 'DATA_REQUEST': {
          setDataFlowMetrics((prev) => ({
            ...prev,
            requestCount: prev.requestCount + 1,
            activeConnections: Math.min(3, prev.activeConnections + 1),
          }));
          break;
        }

        case 'DATA_RESPONSE': {
          const data = event.data as { size_kb?: number };
          setDataFlowMetrics((prev) => ({
            ...prev,
            responseCount: prev.responseCount + 1,
            totalDataTransferred: prev.totalDataTransferred + Number(data.size_kb ?? 10),
            averageLatency: Math.max(0, prev.averageLatency - 5),
          }));
          break;
        }
      }
    });
  }, [events, waterThreshold]);

  const kpis = useMemo(() => {
    const alertCount = alerts.filter((a) => a.type === 'ALERT').length;
    const maxWaterLevel = Math.max(regions[0].waterLevel, regions[1].waterLevel, regions[2].waterLevel);
    const dangerRegions = Object.values(regions).filter((r) => r.isDanger).length;
    return { alertCount, maxWaterLevel, dangerRegions };
  }, [alerts, regions]);

  const handleAlertDismiss = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
                Smart Disaster Response — Flood Risk (SPADE)
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Client–Server + Parameter Server + P2P + Realtime Sensors</p>
            </div>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <>
                  <Wifi className="h-5 w-5 text-green-600" />
                  <Badge variant="default" className="bg-green-600">
                    Connected
                  </Badge>
                </>
              ) : (
                <>
                  <WifiOff className="h-5 w-5 text-red-600" />
                  <Badge variant="destructive">Disconnected</Badge>
                </>
              )}
            </div>
          </div>

          <div>
            <Badge variant={simulationRunning ? 'default' : 'secondary'} className={simulationRunning ? 'bg-blue-600' : ''}>
              {simulationRunning ? '● Running' : '○ Not running'}
            </Badge>
          </div>

          {error && <div className="text-sm text-red-600 dark:text-red-400">{error}</div>}
        </div>

        {/* KPI Cards */}
        <KPICards globalAccuracy={globalAccuracy} alertCount={kpis.alertCount} maxWaterLevel={kpis.maxWaterLevel} dangerRegions={kpis.dangerRegions} />

        {/* Region Cards */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Region Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((rid) => (
              <RegionCard
                key={rid}
                regionId={rid}
                waterLevel={regions[rid].waterLevel}
                threshold={waterThreshold}
                isDanger={regions[rid].isDanger}
                features={regions[rid].features}
                neighbors={NEIGHBORS[rid as keyof typeof NEIGHBORS]}
                mlProba={regions[rid].mlProba} // ✅ NEW
              />
            ))}
          </div>
        </div>

        {/* Topology & Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <NeighborDiagram dangerRegions={Object.keys(regions).filter((k) => regions[Number(k)].isDanger).map(Number)} />
          <div className="lg:col-span-2">
            <WaterLevelChart data={chartData} threshold={waterThreshold} />
          </div>
        </div>

        <div>
          <RiskChart data={riskChartData} />
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Machine Learning Pipeline</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TrainingProgress trainingSessions={trainingSessions} />
            <ParameterServer ceaStatus={ceaStatus} />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Network Communication</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <P2PCommunication messages={p2pMessages} />
            <DataFlow metrics={dataFlowMetrics} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <AlertsPanel alerts={alerts} onClear={handleAlertDismiss} />
          </div>
          <div className="lg:col-span-2">
            <EventsTable events={events} />
          </div>
        </div>
      </div>
    </main>
  );
}
