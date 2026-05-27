'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { QuizQuestion, QuizAnswer } from '@/lib/types';

interface QuizCardProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  onAnswer: (answer: QuizAnswer) => void;
  onBack: () => void;
  canGoBack: boolean;
}

export default function QuizCard({
  question,
  questionIndex,
  totalQuestions,
  onAnswer,
  onBack,
  canGoBack,
}: QuizCardProps) {
  const typeLabel = {
    'text-choice': '选择题',
    'visual-choice': '视觉题',
    binary: '二选一',
    scenario: '情景题',
  };

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-lg mx-auto"
    >
      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-xs text-purple-400/60">
          {typeLabel[question.type]}
        </span>
        <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-300"
            style={{
              width: `${((questionIndex + 1) / totalQuestions) * 100}%`,
            }}
          />
        </div>
        <span className="text-xs text-white/40">
          {questionIndex + 1}/{totalQuestions}
        </span>
      </div>

      {/* Question */}
      <h3 className="text-xl md:text-2xl font-bold text-white mb-6 text-center">
        {question.question}
      </h3>

      {/* Options */}
      <div
        className={`grid gap-3 ${
          question.type === 'visual-choice'
            ? 'grid-cols-2 md:grid-cols-3'
            : 'grid-cols-1'
        }`}
      >
        {question.options.map((option, idx) => (
          <motion.button
            key={option.value}
            className={`
              p-4 rounded-xl text-left border transition-all
              border-white/10 bg-white/5
              hover:border-purple-400/50 hover:bg-purple-500/10
              active:scale-95
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            onClick={() =>
              onAnswer({
                questionId: question.id,
                selectedValue: option.value,
                dimension: question.dimension,
              })
            }
          >
            <span className="text-2xl mr-3">{option.emoji}</span>
            <span className="text-white/80">{option.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Back button */}
      {canGoBack && (
        <button
          onClick={onBack}
          className="mt-6 text-white/40 text-sm hover:text-white/70 transition-colors mx-auto block"
        >
          ← 上一题
        </button>
      )}
    </motion.div>
  );
}
