import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

const announcements = [
  { id: 1, title: '祝各位同事端午安康！', bgColor: 'from-blue-400 to-blue-600' },
  { id: 2, title: '周五打扫卫生通知', bgColor: 'from-cyan-400 to-blue-500' },
  { id: 3, title: '春节假期通知', bgColor: 'from-blue-500 to-indigo-600' },
];

export function AnnouncementCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg">
      {/* 滑动容器 */}
      <motion.div
        className="flex h-full"
        animate={{ x: `${-currentIndex * 100}%` }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {announcements.map((announcement, index) => (
          <div
            key={announcement.id}
            className={`w-full h-full flex-shrink-0 bg-gradient-to-r ${announcement.bgColor}`}
          >
            {/* 装饰图案 - 右侧喇叭图形 */}
            <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30">
              <svg viewBox="0 0 200 156" className="w-full h-full" fill="none">
                {/* 喇叭主体 */}
                <ellipse cx="120" cy="78" rx="60" ry="50" fill="currentColor" className="text-blue-300" opacity="0.4" />
                <ellipse cx="140" cy="78" rx="45" ry="38" fill="currentColor" className="text-blue-200" opacity="0.3" />
                {/* 圆形装饰 */}
                <circle cx="160" cy="55" r="15" fill="currentColor" className="text-cyan-300" opacity="0.5" />
                <circle cx="175" cy="85" r="8" fill="currentColor" className="text-white" opacity="0.4" />
                <circle cx="155" cy="105" r="12" fill="currentColor" className="text-blue-200" opacity="0.3" />
              </svg>
            </div>

            {/* 标题文字 */}
            <div className="relative z-10 flex items-center h-full px-6">
              <h3 className="text-white text-[28px] leading-tight max-w-[60%]">
                {announcement.title}
              </h3>
            </div>
          </div>
        ))}
      </motion.div>

      {/* 轮播指示器 - 固定在右下角 */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2 z-20">
        {announcements.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex
                ? 'bg-white'
                : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}