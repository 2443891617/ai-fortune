import { NextRequest, NextResponse } from 'next/server';
import { synthesizeVolcengine } from '@/lib/volctts';

export async function POST(req: NextRequest) {
  try {
    const { text, voiceId } = await req.json();

    if (!text || !voiceId) {
      return NextResponse.json(
        { error: '缺少文本或音色参数' },
        { status: 400 }
      );
    }

    const audioBuffer = await synthesizeVolcengine(text, voiceId);

    return new Response(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.byteLength.toString(),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err: any) {
    console.error('TTS error:', err.message);
    return NextResponse.json(
      { error: err.message || '语音合成失败' },
      { status: 500 }
    );
  }
}
