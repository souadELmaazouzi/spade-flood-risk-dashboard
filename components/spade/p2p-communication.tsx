'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, MessageCircle, Send, Zap } from 'lucide-react';
import { format } from 'date-fns';

interface P2PMessage {
  id: string;
  from: number;
  to: number;
  type: 'ALERT' | 'DATA' | 'ACK';
  timestamp: string;
  severity?: 'info' | 'warning' | 'critical';
  message: string;
}

interface P2PCommunicationProps {
  messages: P2PMessage[];
  maxVisible?: number;
}

export function P2PCommunication({ messages, maxVisible = 8 }: P2PCommunicationProps) {
  const recentMessages = messages.slice(-maxVisible).reverse();
  const alertCount = messages.filter((m) => m.type === 'ALERT').length;
  const dataCount = messages.filter((m) => m.type === 'DATA').length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ALERT':
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'DATA':
        return <Send className="h-4 w-4 text-blue-400" />;
      case 'ACK':
        return <Zap className="h-4 w-4 text-green-400" />;
      default:
        return <MessageCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'info':
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <Card className="border border-pink-500/20 bg-gradient-to-br from-pink-950/20 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-pink-400" />
            <CardTitle>P2P Communication</CardTitle>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="text-red-400 border-red-400/50">
              Alerts: {alertCount}
            </Badge>
            <Badge variant="outline" className="text-blue-400 border-blue-400/50">
              Data: {dataCount}
            </Badge>
          </div>
        </div>
        <CardDescription>Neighbor-to-neighbor messages in P2P network</CardDescription>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No P2P messages yet</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {recentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-lg border ${getSeverityColor(msg.severity)} space-y-1`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {getTypeIcon(msg.type)}
                    <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
                      Region {msg.from} → {msg.to}
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-xs shrink-0">
                    {msg.type}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 break-words">{msg.message}</p>
                <div className="text-xs text-gray-500 pt-1">
                  {format(new Date(msg.timestamp), 'HH:mm:ss')}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
