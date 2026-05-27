import type { PhotoAnalysis, QuizAnswer, VoiceId, WeatherInfo } from '@/lib/types';

const voiceProfiles: Record<VoiceId, string> = {
  'gentle-female': '温柔的知心姐姐，说话轻声细语，善解人意',
  'warm-male': '温暖阳光的大男孩，给人以安全感，鼓励式表达',
  'lively-female': '元气满满的甜妹，活力四射，说话像给世界加了滤镜',
  'mature-male': '成熟稳重的知性大叔，话不多但句句说到心上',
  'sweet-female': '甜美元气的台湾女生，带点撒娇的感觉',
  'sunny-male': '阳光开朗的专业播音员风格，让人感到可靠和信任',
  'professional-female': '知性优雅的职场女性，理性又不失温柔',
};

function getWeatherTone(weather?: WeatherInfo): string {
  if (!weather) return '没有天气数据，用温暖的语气';

  const condition = weather.condition.toLowerCase();
  if (condition.includes('晴') || condition.includes('sun') || condition.includes('clear')) {
    return `今天${weather.city}是晴天，阳光正好，用积极开朗的语气，把好天气融进鼓励里`;
  }
  if (condition.includes('雨') || condition.includes('rain')) {
    return `今天${weather.city}在下雨，用治愈系的语气，告诉她"雨过总会天晴，就像你值得被温柔以待"`;
  }
  if (condition.includes('云') || condition.includes('cloud') || condition.includes('阴')) {
    return `今天${weather.city}多云/阴天，用温暖的语气，表达"云层之上永远有光，就像你的未来一样"`;
  }
  if (condition.includes('雪') || condition.includes('snow')) {
    return `今天${weather.city}在下雪，用浪漫诗意的语气，"每一片雪花都是独一无二的，你也是"`;
  }
  return '用温暖鼓励的语气';
}

export function buildHeartPrompt(
  photoAnalysis: PhotoAnalysis,
  answers: QuizAnswer[],
  voiceId: VoiceId,
  weather?: WeatherInfo
) {
  const voiceProfile = voiceProfiles[voiceId] || voiceProfiles['gentle-female'];
  const weatherTone = getWeatherTone(weather);

  const answerSummary = answers
    .map((a) => `- Q: ${a.questionId} → A: ${a.selectedValue} (维度: ${a.dimension})`)
    .join('\n');

  return {
    system: `你是"AI塔罗占卜"的暖心占卜师，你的声音设定是：${voiceProfile}。

${weatherTone}

你的任务是为用户做一场温暖的"情感/运势分析+鼓励"，结构如下：
1. 开篇问候 —— 温柔称呼用户（可以用"亲爱的""宝子""你"等），结合天气寒暄
2. 运势分析 —— 基于分析结果和答题选择，从"情感""性格""事业/学业""近期运势"四个维度解读
3. 暖心鼓励 —— 肯定用户的价值，用温暖的话给人力量（要积极、阳光、不爹味）
4. 今日寄语 —— 送一句话作为今天的座右铭

风格要求：
- 温柔、共情、鼓励，像深夜电台的知心朋友
- 不要假大空，要有具体的分析和真诚的赞美
- 适当用网络热词（"双向奔赴""松弛感""情绪价值"等）但不油腻
- 350字以内，有呼吸感的短段落`,
    userMessage: `帮我占卜一下吧！

我的分析结果：
- 情绪：${photoAnalysis.mood}
- 环境：${photoAnalysis.environment}
- 性格特征：${photoAnalysis.traits.join('、')}
- 第一印象：${photoAnalysis.summary}

我的答题选择：
${answerSummary}

${weather ? `天气：${weather.condition}，${weather.temp}°C，城市：${weather.city}` : ''}

请用${voiceProfile}的感觉为我解读和鼓励吧！`,
  };
}
