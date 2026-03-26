import { NextResponse } from 'next/server';
import { currentTransport } from '@/lib/transport';
import { RobotPayload } from '@/types';
import { saveConfig } from '@/lib/storage';
import { ZONES } from '@/lib/zones';

export async function POST(request: Request) {
  try {
    const payload: RobotPayload = await request.json();

    const missing = ZONES.filter((zone) => zone.required && !payload.assignments[zone.id]).map(
      (zone) => zone.shortLabel
    );
    if (missing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Missing required zones in payload: ${missing.join(', ')}`,
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }
    
    const result = await currentTransport.send(payload);
    
    if (result.success) {
      saveConfig({
        locked: payload.locked,
        lastSentAt: result.timestamp,
        status: 'sent',
      });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to send configuration',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
