'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Wifi, WifiOff } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ConnectionStatusProps {
  isConnected: boolean;
  error?: string | null;
  lastEventTime?: string;
}

export function ConnectionStatus({
  isConnected,
  error,
  lastEventTime,
}: ConnectionStatusProps) {
  const [timeAgo, setTimeAgo] = useState<string>('');

  useEffect(() => {
    if (!lastEventTime) return;

    const update = () => {
      const now = new Date();
      const lastTime = new Date(lastEventTime);
      const secondsAgo = Math.floor((now.getTime() - lastTime.getTime()) / 1000);

      if (secondsAgo < 60) {
        setTimeAgo(`${secondsAgo}s ago`);
      } else if (secondsAgo < 3600) {
        setTimeAgo(`${Math.floor(secondsAgo / 60)}m ago`);
      } else {
        setTimeAgo(`${Math.floor(secondsAgo / 3600)}h ago`);
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [lastEventTime]);

  if (isConnected && !error) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          <span className="font-semibold">Connected</span>
          {lastEventTime && <span className="ml-2 text-sm">(last event {timeAgo})</span>}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
      <AlertCircle className="h-4 w-4 text-red-600" />
      <AlertDescription className="text-red-800 dark:text-red-200">
        <span className="font-semibold">Disconnected</span>
        {error && <span className="ml-2 text-sm">{error}</span>}
      </AlertDescription>
    </Alert>
  );
}
