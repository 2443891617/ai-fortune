import { NextRequest, NextResponse } from 'next/server';
import { deepseekMessage } from '@/lib/ai';
import { presetQuestions } from '@/data/quiz-bank';
import type { QuizQuestion, PhotoAnalysis } from '@/lib/types';

const QUIZ_SYSTEM = `你是"AI塔罗占卜"的出题师。根据用户分析结果，从题库中挑选最匹配的题目，再额外生成2-3道个性化题目。

返回JSON格式（只返回JSON，不要其他内容）：
{
  "selectedIds": ["p1", "l2"],
  "dynamicQuestions": [
    {
      "id": "d1",
      "type": "text-choice",
      "question": "题目文字",
      "options": [
        {"label": "选项A", "value": "a", "emoji": "😊"},
        {"label": "选项B", "value": "b", "emoji": "😢"}
      ],
      "dimension": "personality",
      "tags": ["tag1", "tag2"]
    }
  ]
}`;

function buildQuizContext(analysis: PhotoAnalysis) {
  return `用户分析结果：
- 情绪状态：${analysis.mood}
- 环境：${analysis.environment}
- 性格特点：${analysis.traits.join('、')}
- 第一印象：${analysis.summary}

可选题库：
${presetQuestions
  .map(
    (q) =>
      `[${q.id}] ${q.question} (维度:${q.dimension}, 标签:${q.tags.join(',')})`
  )
  .join('\n')}

请根据用户特点挑选最合适的5-6道题，再生成2-3道个性化题。总共8-9道。`;
}

export async function POST(req: NextRequest) {
  try {
    const { analysis } = await req.json();

    if (!analysis) {
      return NextResponse.json({ error: '缺少分析数据' }, { status: 400 });
    }

    const raw = await deepseekMessage(
      QUIZ_SYSTEM,
      buildQuizContext(analysis as PhotoAnalysis),
      { maxTokens: 2048, temperature: 0.8 }
    );

    const cleaned = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleaned);

    const selectedQuestions = result.selectedIds
      .map((id: string) => presetQuestions.find((q) => q.id === id))
      .filter(Boolean) as QuizQuestion[];

    const dynamicQuestions: QuizQuestion[] = (result.dynamicQuestions || []).map(
      (q: Partial<QuizQuestion>) => ({ ...q, isDynamic: true })
    );

    return NextResponse.json({
      questions: [...selectedQuestions, ...dynamicQuestions],
    });
  } catch (err) {
    console.error('Quiz generation error:', err);
    return NextResponse.json(
      { error: '题目生成失败，请重试' },
      { status: 500 }
    );
  }
}
