import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
  baseURL: 'https://api.deepseek.com/v1',
});

export async function deepseekMessage(
  system: string,
  userMessage: string,
  options?: { maxTokens?: number; temperature?: number }
) {
  const response = await client.chat.completions.create({
    model: 'deepseek-chat',
    max_tokens: options?.maxTokens ?? 2048,
    temperature: options?.temperature ?? 0.9,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userMessage },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('Empty response from DeepSeek');
  return content;
}

export async function deepseekStream(
  system: string,
  userMessage: string,
  options?: { maxTokens?: number; temperature?: number }
) {
  const stream = await client.chat.completions.create({
    model: 'deepseek-chat',
    max_tokens: options?.maxTokens ?? 2048,
    temperature: options?.temperature ?? 0.9,
    stream: true,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userMessage },
    ],
  });

  return stream;
}
