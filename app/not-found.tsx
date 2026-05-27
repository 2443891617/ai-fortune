import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="text-8xl mb-6 animate-float">🃏</div>
      <h2 className="text-2xl font-bold text-white mb-3">
        这张牌不属于任何牌阵
      </h2>
      <p className="text-white/50 mb-8">
        你要找的页面不存在，命运没有指引你到这里来。
      </p>
      <Link
        href="/"
        className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:from-purple-500 hover:to-pink-500 transition-all"
      >
        回到牌阵
      </Link>
    </div>
  );
}
