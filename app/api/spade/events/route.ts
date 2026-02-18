import { NextRequest, NextResponse } from 'next/server';
import { store, type SpadeEvent } from '../../spade/store';

export async function POST(req: NextRequest) {
  try {
    const event = (await req.json()) as SpadeEvent;

    if (!event.type || !event.timestamp) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
    }

    store.add(event);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to process event' }, { status: 500 });
  }
}

// (optionnel) si quelqu'un ouvre /api/spade/events en GET => message clair
export async function GET() {
  return NextResponse.json({
    ok: true,
    message: 'POST events to this endpoint. Use /api/spade/events/latest or /api/spade/events/stream for reading.',
    count: store.all().length,
    last: store.all().at(-1) ?? null,
  });
}
