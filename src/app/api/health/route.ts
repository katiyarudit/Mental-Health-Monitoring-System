import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    stack: 'nextjs-mongodb',
    timestamp: new Date().toISOString(),
  });
}
