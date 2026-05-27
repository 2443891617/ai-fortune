// CosyVoice3 TTS via DashScope API
// Falls back to Edge-TTS if CosyVoice is unavailable

const DASHSCOPE_URL =
  'https://dashscope.aliyuncs.com/api/v1/services/audio/tts/SpeechSynthesizer';

// Maps our VoiceId to CosyVoice voice names (V2 model)
const COSYVOICE_MAP: Record<string, string> = {
  'gentle-female': 'longxiaochun_v2',
  'warm-male': 'longanyang',
  'lively-female': 'longanhuan',
  'mature-male': 'longxiaocheng_v2',
  'sweet-female': 'longxiaoxia_v2',
  'sunny-male': 'longxiaobai_v2',
  'professional-female': 'longwan_v2',
};

export function getCosyVoiceName(voiceId: string): string {
  return COSYVOICE_MAP[voiceId] || 'longxiaochun_v2';
}

export async function synthesizeCosyVoice(
  text: string,
  voiceId: string
): Promise<ArrayBuffer> {
  const apiKey = process.env.DASHSCOPE_API_KEY || '';
  if (!apiKey) throw new Error('DASHSCOPE_API_KEY not configured');

  const voice = getCosyVoiceName(voiceId);

  const body = {
    model: 'cosyvoice-v2',
    input: {
      text,
      voice,
      format: 'mp3',
      sample_rate: 24000,
    },
  };

  const response = await fetch(DASHSCOPE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`CosyVoice HTTP ${response.status}: ${errText}`);
  }

  return response.arrayBuffer();
}
