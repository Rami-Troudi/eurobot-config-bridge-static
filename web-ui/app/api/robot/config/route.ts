import { NextResponse } from 'next/server';
import { RobotPayload } from '@/types';
import { getPersistedRobotConfig, persistRobotPayload } from '@/lib/robot-storage';

export async function GET() {
  const config = getPersistedRobotConfig();
  if (!config) {
    return NextResponse.json(
      { persisted: false, message: 'No robot config persisted yet' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    persisted: true,
    ...config,
  });
}

export async function POST(request: Request) {
  try {
    const payload: RobotPayload = await request.json();
    const ack = persistRobotPayload(payload);
    const status = ack.accepted ? 200 : 400;

    return NextResponse.json(
      {
        success: ack.accepted,
        message: ack.accepted
          ? 'Robot config persisted successfully'
          : `Robot rejected config: ${ack.reason}`,
        timestamp: ack.storedAt,
        ack,
      },
      { status }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to process robot config payload',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
