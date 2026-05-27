// Volcengine TTS client — 火山引擎豆包语音
// REST API: operation="query" 一次性返回完整音频（无需 submit+poll）
// 文本上限 ~900 chars (1024 bytes UTF-8)，超长自动分段拼接

const TTS_URL = 'https://openspeech.bytedance.com/api/v1/tts';
const MAX_TEXT_CHARS = 900; // safe limit under 1024 bytes

function getAuth() {
  return `Bearer;${process.env.VOLCENGINE_TOKEN || ''}`;
}

function getAppInfo() {
  return {
    appid: process.env.VOLCENGINE_APP_ID || '',
    token: process.env.VOLCENGINE_TOKEN || '',
    cluster: 'volcano_tts',
  };
}

// Voice mapping
const VOICE_MAP: Record<string, string> = {
  // 恶搞模式 - 方言
  beijing:    'BV701_streaming',
  chongqing:  'BV019_streaming',
  sichuan:    'BV019_streaming',
  guangxi:    'BV213_streaming',
  dongbei:    'BV021_streaming',
  // 心动模式 - 声优
  'gentle-female':      'BV104_streaming',
  'warm-male':           'BV008_streaming',
  'lively-female':       'BV405_streaming',
  'mature-male':         'BV102_streaming',
  'sweet-female':        'BV405_streaming',
  'sunny-male':          'BV123_streaming',
  'professional-female': 'BV009_streaming',
};

function getVoice(voiceId: string): string {
  return VOICE_MAP[voiceId] || 'BV104_streaming';
}

interface TTSResponse {
  reqid: string;
  code: number;
  message: string;
  sequence: number;
  data?: string;
  addition?: { duration: string };
}

async function synthesizeOne(text: string, voice: string): Promise<Buffer> {
  const body = {
    app: getAppInfo(),
    user: { uid: 'ai-fortune' },
    audio: { voice_type: voice, encoding: 'mp3', rate: 24000 },
    request: {
      reqid: `af-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      text_type: 'plain' as const,
      operation: 'query' as const,
    },
  };

  const res = await fetch(TTS_URL, {
    method: 'POST',
    headers: { Authorization: getAuth(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  const json: TTSResponse = await res.json();

  if (json.code === 3000 && json.data) {
    return Buffer.from(json.data, 'base64');
  }

  // Retry once on flaky errors
  if (json.code === 3011) {
    await new Promise((r) => setTimeout(r, 1500));
    const retry = await fetch(TTS_URL, {
      method: 'POST',
      headers: { Authorization: getAuth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, request: { ...body.request, reqid: `af-retry-${Date.now()}` } }),
      signal: AbortSignal.timeout(30000),
    });
    const retryJson: TTSResponse = await retry.json();
    if (retryJson.code === 3000 && retryJson.data) {
      return Buffer.from(retryJson.data, 'base64');
    }
    throw new Error(`TTS 失败: ${retryJson.message}`);
  }

  throw new Error(`TTS 失败: ${json.message} (code=${json.code})`);
}

export async function synthesizeVolcengine(
  text: string,
  voiceId: string
): Promise<ArrayBuffer> {
  const appId = process.env.VOLCENGINE_APP_ID;
  const token = process.env.VOLCENGINE_TOKEN;
  if (!appId || !token) throw new Error('火山引擎 TTS 未配置');

  const cleanText = text
    .replace(/[\p{Emoji}\p{Emoji_Presentation}]/gu, '')
    .trim();
  if (!cleanText) throw new Error('文本为空');

  const voice = getVoice(voiceId);

  // Split long text into chunks at sentence boundaries
  if (cleanText.length <= MAX_TEXT_CHARS) {
    const buf = await synthesizeOne(cleanText, voice);
    return new Uint8Array(buf).buffer as ArrayBuffer;
  }

  // Chunk at punctuation boundaries
  const chunks = cleanText.match(/[^。！？；\n]+[。！？；\n]?/g) || [cleanText];
  const buffers: Buffer[] = [];
  let current = '';

  for (const chunk of chunks) {
    if ((current + chunk).length > MAX_TEXT_CHARS) {
      if (current) buffers.push(await synthesizeOne(current, voice));
      current = chunk;
    } else {
      current += chunk;
    }
  }
  if (current) buffers.push(await synthesizeOne(current, voice));

  // Concatenate MP3 buffers (simple concat works for MP3 frames)
  const total = Buffer.concat(buffers);
  return new Uint8Array(total).buffer as ArrayBuffer;
}
