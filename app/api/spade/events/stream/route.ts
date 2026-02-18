import { store } from '../../store';

export function GET() {
  const stream = new ReadableStream({
    start(controller) {
      store.clients.add(controller);

      // Envoyer les events existants
      store.all().forEach((event) => {
        const data = `data: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(new TextEncoder().encode(data));
      });

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(': heartbeat\n\n'));
        } catch {
          clearInterval(heartbeat);
          store.clients.delete(controller);
        }
      }, 30000);

      return () => {
        clearInterval(heartbeat);
        store.clients.delete(controller);
      };
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
