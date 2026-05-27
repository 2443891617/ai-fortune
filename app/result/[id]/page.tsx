import Link from 'next/link';
import Card from '@/components/ui/Card';

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 text-center">
      <div className="text-6xl mb-6 animate-float">🃏</div>
      <Card className="max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-gradient mb-4">
          占卜结果
        </h2>
        <p className="text-white/50 mb-6">
          该分享链接目前是预览状态。完整分享功能需要部署后使用。
        </p>
        <div className="text-xs text-white/30 font-mono break-all">
          Session: {id}
        </div>
      </Card>

      <Link
        href="/"
        className="mt-6 px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:from-purple-500 hover:to-pink-500 transition-all"
      >
        回首页
      </Link>
    </div>
  );
}
