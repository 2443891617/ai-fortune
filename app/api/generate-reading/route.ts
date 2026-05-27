import { NextRequest, NextResponse } from 'next/server';
import { deepseekStream } from '@/lib/ai';
import { buildRoastPrompt } from '@/lib/prompts/roast';
import { buildHeartPrompt } from '@/lib/prompts/heart';
import type { Dialect, PhotoAnalysis, QuizAnswer, VoiceId, WeatherInfo } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, dialect, photoAnalysis, answers, voiceId, weather } = body;

    if (!mode || !photoAnalysis || !answers) {
      return NextResponse.json({ error: '缺少必要数据' }, { status: 400 });
    }

    let system: string;
    let userMessage: string;

    if (mode === 'roast') {
      if (!dialect) {
        return NextResponse.json({ error: '未选择方言' }, { status: 400 });
      }
      const prompt = buildRoastPrompt(
        dialect as Dialect,
        photoAnalysis as PhotoAnalysis,
        answers as QuizAnswer[]
      );
      system = prompt.system;
      userMessage = prompt.userMessage;
    } else if (mode === 'heart') {
      const prompt = buildHeartPrompt(
        photoAnalysis as PhotoAnalysis,
        answers as QuizAnswer[],
        (voiceId as VoiceId) || 'zh-CN-XiaoxiaoNeural',
        weather as WeatherInfo | undefined
      );
      system = prompt.system;
      userMessage = prompt.userMessage;
    } else {
      return NextResponse.json({ error: '未知模式' }, { status: 400 });
    }

    const stream = await deepseekStream(system, userMessage, {
      maxTokens: 2048,
      temperature: 0.95,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content;
          if (text) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
            );
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    console.error('Reading generation error:', err);
    return NextResponse.json({ error: '生成失败，请重试' }, { status: 500 });
  }
}
