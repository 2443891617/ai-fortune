'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="text-6xl mb-6">🔮</div>
      <h2 className="text-2xl font-bold text-white mb-3">
        命运之轮卡住了...
      </h2>
      <p className="text-white/50 mb-8 max-w-md">
        发生了一些意外，可能是网络波动或是魔法用完了。要不试试重新开始？
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="px-6 py-2 rounded-xl bg-purple-600 text-white font-medium hover:bg-purple-500 transition-all"
        >
          再试一次
        </button>
        <Link
          href="/"
          className="px-6 py-2 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 transition-all"
        >
          回首页
        </Link>
      </div>
    </div>
  );
}
