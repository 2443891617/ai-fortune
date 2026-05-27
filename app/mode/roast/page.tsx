'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import PhotoUpload from '@/components/ui/PhotoUpload';
import QuizCard from '@/components/ui/QuizCard';
import Card from '@/components/ui/Card';
import { useTTS } from '@/components/ui/useTTS';
import { dialectList } from '@/lib/dialects';
import type {
  Dialect,
  PhotoAnalysis,
  QuizQuestion,
  QuizAnswer,
} from '@/lib/types';

type Step = 'photo' | 'self-description' | 'dialect-select' | 'quiz' | 'result' | 'loading-analysis' | 'loading-quiz' | 'loading-result';

export default function RoastPage() {
  const [step, setStep] = useState<Step>('photo');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoAnalysis, setPhotoAnalysis] = useState<PhotoAnalysis | null>(null);
  const [dialect, setDialect] = useState<Dialect>('chongqing');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [resultText, setResultText] = useState('');
  const [selfDesc, setSelfDesc] = useState('');
  const hasSpoken = useRef(false);
  const { speak } = useTTS();

  // Auto-play TTS when result is ready
  useEffect(() => {
    if (step === 'result' && resultText && !hasSpoken.current) {
      hasSpoken.current = true;
      (async () => {
        try {
          const cleanText = resultText.replace(/[\p{Emoji}\p{Emoji_Presentation}]/gu, '');
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText, voiceId: dialect }),
          });
          if (res.ok) {
            const blob = await res.blob();
            const audio = new Audio(URL.createObjectURL(blob));
            await audio.play();
          } else {
            throw new Error('API failed');
          }
        } catch {
          try { await speak(resultText, 'roast', dialect); } catch {}
        }
      })();
    }
    if (step !== 'result') hasSpoken.current = false;
  }, [step, resultText]);

  const handlePhotoReady = useCallback((_base64: string, _mediaType: string) => {
    setPhoto(_base64);
    setStep('self-description');
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (selfDesc.trim().length < 3) { alert('请至少输入3个字描述自己'); return; }
    setStep('loading-analysis');
    try {
      const res = await fetch('/api/analyze-photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ selfDescription: selfDesc }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPhotoAnalysis(data);
      setStep('dialect-select');
    } catch (err) { console.error(err); alert('分析失败，请重试'); setStep('self-description'); }
  }, [selfDesc]);

  const handleDialectConfirm = useCallback(async () => {
    if (!photoAnalysis) return;
    setStep('loading-quiz');
    try {
      const res = await fetch('/api/generate-quiz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analysis: photoAnalysis, mode: 'roast' }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setQuestions(data.questions);
      setAnswers([]);
      setStep('quiz');
    } catch (err) { console.error(err); alert('题目生成失败，请重试'); setStep('dialect-select'); }
  }, [photoAnalysis]);

  const handleAnswer = useCallback((answer: QuizAnswer) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    if (newAnswers.length >= questions.length) { setStep('loading-result'); generateReading(newAnswers); }
  }, [answers, questions.length]);

  const handleBack = useCallback(() => { if (answers.length > 0) setAnswers(answers.slice(0, -1)); }, [answers]);

  const generateReading = async (finalAnswers: QuizAnswer[]) => {
    try {
      const res = await fetch('/api/generate-reading', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'roast', dialect, photoAnalysis, answers: finalAnswers }) });
      const reader = res.body?.getReader();
      if (!reader) throw new Error('No stream');
      const decoder = new TextDecoder();
      let text = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value).split('\n')) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try { text += JSON.parse(line.slice(6)).text; setResultText(text); } catch {}
          }
        }
      }
      setStep('result');
    } catch (err) { console.error(err); alert('生成失败，请重试'); setStep('quiz'); }
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-2xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="text-white/40 hover:text-white/70 text-sm">← 回首页</Link>
        <h2 className="text-2xl font-bold text-white">🃏 恶搞模式</h2>
      </div>

      <AnimatePresence mode="wait">
        {step === 'photo' && (
          <motion.div key="photo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-white/60 text-center mb-6">先来张照片，让AI看看你的"面相"👀</p>
            <PhotoUpload onPhotoReady={handlePhotoReady} />
          </motion.div>
        )}

        {step === 'self-description' && (
          <motion.div key="selfdesc" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-md mx-auto">
            <p className="text-white/60 text-center mb-4">用一句话描述你自己 ✍️</p>
            <textarea className="w-full p-4 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/25 focus:border-purple-400/50 focus:outline-none resize-none h-28" placeholder="比如：我是个社恐程序员，平时喜欢宅在家撸猫打游戏..." value={selfDesc} onChange={(e) => setSelfDesc(e.target.value)} maxLength={200} />
            <p className="text-right text-white/20 text-xs mt-1">{selfDesc.length}/200</p>
            <button onClick={handleAnalyze} className="w-full py-3 rounded-xl mt-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:from-purple-500 hover:to-pink-500 transition-all">让 AI 分析我 →</button>
          </motion.div>
        )}

        {step === 'loading-analysis' && (
          <motion.div key="loading-analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/60">AI 正在解读你的灵魂...</p>
          </motion.div>
        )}

        {step === 'dialect-select' && (
          <motion.div key="dialect" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="text-white/60 text-center mb-6">选一位方言大师来"锐评"你</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {dialectList.map((d) => (
                <Card key={d.id} className={`text-center cursor-pointer ${dialect === d.id ? 'border-purple-400/60 bg-purple-500/15' : ''}`} onClick={() => setDialect(d.id)}>
                  <div className="text-3xl mb-2">{d.emoji}</div>
                  <div className="text-white font-medium">{d.label}</div>
                </Card>
              ))}
            </div>
            <button onClick={handleDialectConfirm} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:from-purple-500 hover:to-pink-500 transition-all">确认，开始答题 →</button>
          </motion.div>
        )}

        {step === 'loading-quiz' && (
          <motion.div key="loading-quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/60">正在为你定制专属题目...</p>
          </motion.div>
        )}

        {step === 'quiz' && questions.length > 0 && (
          <QuizCard key={answers.length} question={questions[answers.length]} questionIndex={answers.length} totalQuestions={questions.length} onAnswer={handleAnswer} onBack={handleBack} canGoBack={answers.length > 0} />
        )}

        {step === 'loading-result' && (
          <motion.div key="loading-result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/60">AI 正在掐指一算...</p>
          </motion.div>
        )}

        {(step === 'loading-result' || step === 'result') && resultText && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="max-w-lg mx-auto">
              <div className="text-center mb-4 text-4xl">{dialectList.find((d) => d.id === dialect)?.emoji}</div>
              <div className="text-white/85 leading-relaxed text-base" style={{ whiteSpace: 'pre-wrap' }}>{resultText}</div>
            </Card>
            {step === 'result' && (
              <div className="flex gap-3 mt-6 justify-center">
                <button onClick={() => { setStep('photo'); setPhoto(null); setPhotoAnalysis(null); setQuestions([]); setAnswers([]); setResultText(''); setSelfDesc(''); }} className="px-6 py-2 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 transition-all">再来一次</button>
                <Link href="/" className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:from-purple-500 hover:to-pink-500 transition-all">回首页</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
