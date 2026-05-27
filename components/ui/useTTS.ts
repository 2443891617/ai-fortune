'use client';

import { useCallback, useRef } from 'react';

// Voice patterns to match for different modes
const DIALECT_VOICE_PATTERNS: Record<string, string[]> = {
  beijing: ['Xiaoxiao', 'xiaoxiao'],
  chongqing: ['Yunze', 'yunze'],
  sichuan: ['Yunye', 'yunye'],
  guangxi: ['Xiaomo', 'xiaomo'],
  dongbei: ['Xiaochen', 'xiaochen'],
};

const HEART_VOICE_PATTERNS: Record<string, string[]> = {
  'gentle-female': ['Xiaoxiao', 'xiaoxiao', 'Female'],
  'warm-male': ['Yunxi', 'yunxi', 'Male'],
  'lively-female': ['Xiaoyi', 'xiaoyi'],
  'mature-male': ['Yunjian', 'yunjian'],
  'sweet-female': ['HsiaoChen', 'hsiaochen', 'Taiwan'],
  'sunny-male': ['Yunyang', 'yunyang'],
  'professional-female': ['Yunyang', 'yunyang'],
};

function findBestVoice(
  voices: SpeechSynthesisVoice[],
  patterns: string[]
): SpeechSynthesisVoice | null {
  const zhVoices = voices.filter((v) => v.lang.startsWith('zh'));
  if (zhVoices.length === 0) return null;

  for (const pattern of patterns) {
    const match = zhVoices.find((v) => v.name.includes(pattern));
    if (match) return match;
  }

  // Fallback: prefer neural voices
  const neural = zhVoices.find((v) => v.name.includes('Neural'));
  if (neural) return neural;

  return zhVoices[0];
}

export function useTTS() {
  const speakingRef = useRef(false);

  const speak = useCallback(
    (
      text: string,
      mode: 'roast' | 'heart',
      preference?: string
    ): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) {
          reject(new Error('浏览器不支持语音合成'));
          return;
        }

        // Clean text
        const cleanText = text.replace(/[\p{Emoji}\p{Emoji_Presentation}]/gu, '').trim();
        if (!cleanText) {
          reject(new Error('没有可朗读的文本'));
          return;
        }

        const getVoices = (): SpeechSynthesisVoice[] => {
          const voices = window.speechSynthesis.getVoices();
          if (voices.length > 0) return voices;
          return [];
        };

        const doSpeak = () => {
          const voices = getVoices();
          const patterns =
            mode === 'roast'
              ? DIALECT_VOICE_PATTERNS[preference || ''] || ['Xiaoxiao']
              : HEART_VOICE_PATTERNS[preference || ''] || ['Xiaoxiao'];

          const voice = findBestVoice(voices, patterns);

          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = 'zh-CN';
          utterance.rate = 0.95;
          utterance.pitch = 1.0;
          utterance.volume = 1.0;
          if (voice) utterance.voice = voice;

          utterance.onend = () => {
            speakingRef.current = false;
            resolve();
          };
          utterance.onerror = (e) => {
            speakingRef.current = false;
            reject(new Error(`语音播放失败: ${e.error}`));
          };

          speakingRef.current = true;
          window.speechSynthesis.speak(utterance);
        };

        // Voices might load async in Chrome
        const voices = getVoices();
        if (voices.length > 0) {
          doSpeak();
        } else {
          window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.onvoiceschanged = null;
            doSpeak();
          };
        }
      });
    },
    []
  );

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      speakingRef.current = false;
    }
  }, []);

  return { speak, stop, isSpeaking: () => speakingRef.current };
}
