'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TarotCard } from '@/components/ui/Card';

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-5xl md:text-7xl font-bold mb-4">
          <span className="text-gradient">AI 塔罗占卜</span>
        </h1>
        <p className="text-white/50 text-lg md:text-xl max-w-md mx-auto">
          前世今生 · 命运解读 · 用 AI 之眼，窥见你的灵魂底色
        </p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-6 md:gap-10 z-10">
        <TarotCard
          emoji="🃏"
          title="恶搞模式"
          description="上传你的照片，回答灵魂拷问，让各地方言大师给你一顿犀利「锐评」。北京、重庆、四川、广西、东北……你想被哪个地方的大爷毒舌一番？"
          gradient="bg-gradient-to-br from-purple-900/60 to-purple-600/30"
          onClick={() => router.push('/mode/roast')}
        />

        <TarotCard
          emoji="💝"
          title="心动模式"
          description="想知道今天的运势？上传照片、回答走心问题，AI 结合天气为你分析情感运程，还能选你喜欢的声优声音为你暖心播报。"
          gradient="bg-gradient-to-br from-rose-900/60 to-pink-600/30"
          onClick={() => router.push('/mode/heart')}
        />
      </div>

      <motion.p
        className="mt-12 text-white/25 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        照片仅用于本次分析，不会存储在任何地方
      </motion.p>
    </div>
  );
}
