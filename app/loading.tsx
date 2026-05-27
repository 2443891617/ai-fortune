export default function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-white/40 text-sm">加载中...</p>
    </div>
  );
}
