import { NextResponse } from 'next/server';

// POST /api/spade/reset - Reset dashboard state
export async function POST() {
  // In production, would clear the event buffer here
  return NextResponse.json({ success: true, message: 'Dashboard reset' });
}
