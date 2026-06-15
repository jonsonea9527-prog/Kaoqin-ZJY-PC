import { Lock } from 'lucide-react';
import { Button } from './ui/button';

interface NoAccessPageProps {
  onBack?: () => void;
}

export function NoAccessPage({ onBack }: NoAccessPageProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        {/* 锁图标 - 蓝色渐变 */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <Lock className="w-12 h-12 text-white" strokeWidth={2.5} />
            </div>
          </div>
        </div>

        {/* 提示文字 */}
        <p className="text-gray-500 mb-6">
          对不起，你未该应用的使用权限，请联系以下管理员详询
        </p>

        {/* 挑战按钮 */}
        <Button
          onClick={onBack}
          className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white px-6"
        >
          🔥 挑战
        </Button>
      </div>
    </div>
  );
}
