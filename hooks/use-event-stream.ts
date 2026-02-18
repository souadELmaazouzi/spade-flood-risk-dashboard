'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

export interface SpadeEvent {
  type: string;
  timestamp: string;
  source: string;
  message: string;
  data: Record<string, unknown>;
}

interface UseEventStreamOptions {
  onEvent?: (event: SpadeEvent) => void;
  useSse?: boolean;
}

function makeEventKey(e: SpadeEvent) {
  // Clé stable pour éviter duplicates quand SSE se reconnecte
  // (timestamp seul peut suffire, mais on renforce)
  return `${e.timestamp}|${e.type}|${e.source}|${e.message}`;
}

export function useEventStream(options: UseEventStreamOptions = {}) {
  const [events, setEvents] = useState<SpadeEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Déduplication globale (SSE + polling)
  const seenRef = useRef<Set<string>>(new Set());
  // ✅ Pour polling: mémoriser last length côté ref (pas state)
  const lastCountRef = useRef(0);

  const addEvent = useCallback((event: SpadeEvent) => {
    const key = makeEventKey(event);
    if (seenRef.current.has(key)) return; // ✅ ignore duplicate
    seenRef.current.add(key);

    setEvents((prev) => {
      const updated = [...prev, event];
      // Keep last 200 events
      return updated.slice(Math.max(0, updated.length - 200));
    });

    options.onEvent?.(event);
  }, [options]);

  useEffect(() => {
    const useSse = options.useSse !== false;
    const pollInterval = 2000;

    let pollingTimer: ReturnType<typeof setInterval> | null = null;
    let eventSource: EventSource | null = null;
    let stopped = false;

    const stopPolling = () => {
      if (pollingTimer) {
        clearInterval(pollingTimer);
        pollingTimer = null;
      }
    };

    const startPolling = () => {
      stopPolling();

      const poll = async () => {
        try {
          const res = await fetch('/api/spade/events/latest', { cache: 'no-store' });
          const data = await res.json();

          if (data.events && Array.isArray(data.events)) {
            const buf = data.events as SpadeEvent[];

            // ✅ uniquement nouveaux selon lastCountRef
            if (buf.length > lastCountRef.current) {
              buf.slice(lastCountRef.current).forEach(addEvent);
              lastCountRef.current = buf.length;
            }

            setIsConnected(true);
            setError(null);
          }
        } catch (err) {
          setIsConnected(false);
          setError(
            `Connection error: ${err instanceof Error ? err.message : 'Unknown error'}`
          );
        }
      };

      poll();
      pollingTimer = setInterval(poll, pollInterval);
    };

    if (useSse) {
      eventSource = new EventSource('/api/spade/events/stream');

      eventSource.onopen = () => {
        if (stopped) return;
        setIsConnected(true);
        setError(null);
      };

      eventSource.onmessage = (e) => {
        if (stopped) return;
        try {
          // Ici e.data est déjà le JSON (pas heartbeat)
          const event: SpadeEvent = JSON.parse(e.data);
          addEvent(event);
        } catch (err) {
          // ignore parsing errors
        }
      };

      eventSource.onerror = () => {
        if (stopped) return;
        // ✅ fallback polling
        setIsConnected(false);
        eventSource?.close();
        eventSource = null;
        startPolling();
      };
    } else {
      startPolling();
    }

    return () => {
      stopped = true;
      if (eventSource) eventSource.close();
      stopPolling();
    };
  }, [addEvent, options.useSse]);

  return { events, isConnected, error };
}
