'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PhotoUploadProps {
  onPhotoReady: (base64: string, mediaType: string) => void;
  loading?: boolean;
  label?: string;
}

export default function PhotoUpload({
  onPhotoReady,
  loading = false,
  label = '上传你的照片',
}: PhotoUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        const mediaType = file.type;
        setPreview(dataUrl);
        onPhotoReady(base64, mediaType);
      };
      reader.readAsDataURL(file);
    },
    [onPhotoReady]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <motion.div
      className="w-full max-w-md mx-auto"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            key="upload"
            exit={{ opacity: 0, scale: 0.9 }}
            className={`
              relative border-2 border-dashed rounded-2xl p-12 text-center
              transition-colors cursor-pointer
              ${dragging
                ? 'border-purple-400 bg-purple-500/10'
                : 'border-purple-500/30 hover:border-purple-400/60 bg-purple-500/5'
              }
            `}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />
            <div className="text-5xl mb-4 opacity-50">📸</div>
            <p className="text-white/70 text-lg mb-2">{label}</p>
            <p className="text-white/35 text-sm">
              拖拽照片到此处 或 点击选择文件
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden border border-purple-500/30"
          >
            <img
              src={preview}
              alt="预览"
              className="w-full aspect-[3/4] object-cover"
            />
            {loading && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-white/80 text-sm">AI 正在分析...</p>
              </div>
            )}
            {!loading && (
              <button
                onClick={() => {
                  setPreview(null);
                  if (fileRef.current) fileRef.current.value = '';
                }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white/70 hover:bg-black/70 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
