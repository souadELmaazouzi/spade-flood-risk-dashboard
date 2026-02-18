// app/api/spade/store.ts
export interface SpadeEvent {
    type: string;
    timestamp: string;
    source: string;
    message: string;
    data: Record<string, unknown>;
  }
  
  export const store = {
    buffer: [] as SpadeEvent[],
    clients: new Set<ReadableStreamDefaultController<Uint8Array>>(),
  
    add(event: SpadeEvent) {
      this.buffer.push(event);
      if (this.buffer.length > 1000) this.buffer.shift();
  
      const data = `data: ${JSON.stringify(event)}\n\n`;
      this.clients.forEach((client) => {
        try {
          client.enqueue(new TextEncoder().encode(data));
        } catch {
          this.clients.delete(client);
        }
      });
    },
  
    all() {
      return [...this.buffer];
    },
  
    clear() {
      this.buffer = [];
    },
  };
  