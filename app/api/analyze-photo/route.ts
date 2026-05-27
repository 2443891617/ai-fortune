import { NextRequest, NextResponse } from 'next/server';
import { deepseekMessage } from '@/lib/ai';

const ANALYZE_SYSTEM = `你是一个"AI塔罗占卜"性格分析师。用户会发一段自我描述，你据此推断他的性格特点。返回JSON格式（只返回JSON，不要其他内容）：

{
  "mood": "推断的情绪状态（如开心、忧郁、疲惫、元气满满、平静等）",
  "environment": "推断的生活环境/氛围",
  "traits": ["性格特点1", "性格特点2", "性格特点3"],
  "summary": "一句话总结这个人给人的第一印象（口语化、有趣）"
}`;

export async function POST(req: NextRequest) {
  try {
    const { selfDescription } = await req.json();

    if (!selfDescription || selfDescription.trim().length < 3) {
      return NextResponse.json(
        { error: '请至少输入3个字的描述' },
        { status: 400 }
      );
    }

    const raw = await deepseekMessage(
      ANALYZE_SYSTEM,
      `根据以下自我描述分析我：${selfDescription}`
    );

    const cleaned = raw.replace(/```json|```/g, '').trim();
    const analysis = JSON.parse(cleaned);

    return NextResponse.json(analysis);
  } catch (err) {
    console.error('Analysis error:', err);
    return NextResponse.json(
      { error: '分析失败，请重试' },
      { status: 500 }
    );
  }
}
