'use client';

import type { VoiceId } from '@/lib/types';

const voices: { id: VoiceId; name: string; style: string; emoji: string }[] = [
  { id: 'gentle-female', name: '温柔女声', style: '轻声细语知心姐姐', emoji: '🌸' },
  { id: 'warm-male', name: '温暖男声', style: '阳光大男孩', emoji: '🌟' },
  { id: 'lively-female', name: '活泼女声', style: '元气满满甜妹', emoji: '🎀' },
  { id: 'mature-male', name: '沉稳男声', style: '成熟可靠大叔', emoji: '🍂' },
  { id: 'sweet-female', name: '甜美女声', style: '台湾甜美风', emoji: '🍬' },
  { id: 'sunny-male', name: '阳光男声', style: '专业播音腔', emoji: '☀️' },
  { id: 'professional-female', name: '知性女声', style: '专业优雅', emoji: '🎙️' },
];

interface VoiceSelectorProps {
  selected: VoiceId;
  onSelect: (voice: VoiceId) => void;
}

export default function VoiceSelector({ selected, onSelect }: VoiceSelectorProps) {
  return (
    <div className="space-y-2">
      <p className="text-white/60 text-center mb-4">选择你喜欢的声优音色</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {voices.map((v) => (
          <div
            key={v.id}
            className={`
              p-3 rounded-xl text-center cursor-pointer border transition-all
              ${selected === v.id
                ? 'border-pink-400/60 bg-pink-500/15'
                : 'border-white/10 bg-white/5 hover:border-pink-400/30 hover:bg-pink-500/5'
              }
            `}
            onClick={() => onSelect(v.id)}
          >
            <div className="text-2xl mb-1">{v.emoji}</div>
            <div className="text-white text-sm font-medium">{v.name}</div>
            <div className="text-white/40 text-xs">{v.style}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
