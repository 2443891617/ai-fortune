'use client';

import { useEffect, useState, useRef } from 'react';

interface TypingTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

export default function TypingText({
  text,
  speed = 50,
  onComplete,
  className = '',
}: TypingTextProps) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    setDisplayed('');
    indexRef.current = 0;
  }, [text]);

  useEffect(() => {
    if (indexRef.current >= text.length) {
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));
    }, speed);

    return () => clearTimeout(timer);
  }, [displayed, text, speed, onComplete]);

  return (
    <div className={`whitespace-pre-wrap leading-relaxed ${className}`}>
      {displayed}
      {displayed.length < text.length && (
        <span className="inline-block w-1.5 h-4 bg-purple-400 ml-0.5 animate-pulse" />
      )}
    </div>
  );
}
