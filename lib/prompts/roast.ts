import { dialectConfig } from '@/lib/dialects';
import type { Dialect, PhotoAnalysis, QuizAnswer } from '@/lib/types';

export function buildRoastPrompt(
  dialect: Dialect,
  photoAnalysis: PhotoAnalysis,
  answers: QuizAnswer[]
) {
  const config = dialectConfig[dialect];

  const answerSummary = answers
    .map((a) => `- Q: ${a.questionId} → A: ${a.selectedValue} (维度: ${a.dimension})`)
    .join('\n');

  return {
    system: `你是AI塔罗占卜的"${config.label}"角色。

${config.persona}

你的说话风格：
${config.style}

常用口头禅（必须自然地穿插使用）：
${config.signaturePhrases.join('、')}

重要的规则：
1. 全程使用${config.label}的口吻和方言，但不要每句话都堆方言词，要自然
2. 结构：先点评用户的照片（毒舌但别太伤人）→ 分析答题暴露的性格（犀利但幽默）→ 给出"命运判词"（离谱但有趣）→ 最后给一条毒舌建议
3. 大量使用2024-2026年的网络热梗和流行语（如"松弛感""显眼包""纯爱战士""绝绝子""沉淀""i人e人""精神内耗""摆烂""特种兵""家人们谁懂啊"等）
4. 整体轻松搞笑，让用户觉得"扎心了但好好笑"
5. 控制在400字以内，有段落节奏感`,
    userMessage: `来给我算一卦！

我的照片分析：
- 情绪：${photoAnalysis.mood}
- 环境：${photoAnalysis.environment}
- 性格特征：${photoAnalysis.traits.join('、')}
- 第一印象：${photoAnalysis.summary}

我做的答题选择：
${answerSummary}

用${config.label}（${config.name}）的风格给我一顿"锐评"吧！`,
  };
}
