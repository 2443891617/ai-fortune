export type Mode = 'roast' | 'heart';

export type Dialect =
  | 'beijing'
  | 'chongqing'
  | 'sichuan'
  | 'guangxi'
  | 'dongbei';

// Voice IDs — used for CosyVoice (primary) with Edge-TTS fallback
export type VoiceId =
  | 'gentle-female'
  | 'warm-male'
  | 'lively-female'
  | 'mature-male'
  | 'sweet-female'
  | 'sunny-male'
  | 'professional-female';

// Edge-TTS dialect voice IDs (used for roast mode TTS)
export type DialectVoiceId =
  | 'zh-CN-XiaoxiaoNeural'
  | 'zh-CN-YunzeNeural'
  | 'zh-CN-YunyeNeural'
  | 'zh-CN-XiaomoNeural'
  | 'zh-CN-XiaochenNeural';

export type QuizQuestionType = 'text-choice' | 'visual-choice' | 'binary' | 'scenario';

export type QuizDimension = 'personality' | 'love' | 'career' | 'mood' | 'social';

export interface QuizOption {
  label: string;
  value: string;
  emoji?: string;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  question: string;
  options: QuizOption[];
  dimension: QuizDimension;
  tags: string[];
  isDynamic: boolean;
}

export interface PhotoAnalysis {
  mood: string;
  environment: string;
  traits: string[];
  summary: string;
}

export interface QuizAnswer {
  questionId: string;
  selectedValue: string;
  dimension: QuizDimension;
}

export interface RoastResult {
  dialect: Dialect;
  reading: string;
  highlights: string[];
}

export interface HeartResult {
  voiceId: VoiceId;
  reading: string;
  weather: WeatherInfo;
  highlights: string[];
}

export interface WeatherInfo {
  condition: string;
  temp: number;
  city: string;
  icon: string;
}

export type AppState = {
  mode: Mode;
  photo: string | null;
  photoAnalysis: PhotoAnalysis | null;
  questions: QuizQuestion[];
  answers: QuizAnswer[];
  result: RoastResult | HeartResult | null;
  loading: boolean;
};
