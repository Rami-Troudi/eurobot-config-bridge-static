import { NextResponse } from 'next/server';
import { getConfig, saveConfig, resetConfig } from '@/lib/storage';
import { MatchConfig } from '@/types';

export async function GET() {
  const config = getConfig();
  return NextResponse.json(config);
}

export async function POST(request: Request) {
  try {
    const body: Partial<MatchConfig> = await request.json();
    const config = saveConfig(body);
    return NextResponse.json(config);
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const config = resetConfig();
  return NextResponse.json(config);
}
