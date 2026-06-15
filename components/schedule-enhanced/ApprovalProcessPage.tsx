import { ArrowLeft } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import approvalProcessImg from 'figma:asset/7708e24804cfb4be2a72101ada3308d3896567c1.png';

interface ApprovalProcessPageProps {
  onBack: () => void;
}

export function ApprovalProcessPage({ onBack }: ApprovalProcessPageProps) {
  return (
    <div className="w-full h-screen bg-white flex flex-col">
      {/* 标题栏 - 符合页面标准一规范 */}
      <div className="h-12 px-6 bg-white border-b border-gray-200 flex items-center gap-1">
        <button 
          onClick={onBack}
          className="flex items-center gap-1 text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">返回</span>
        </button>
        <span className="text-gray-300 mx-2">/</span>
        <span className="font-semibold">设置审批流程</span>
      </div>
      
      {/* 图片内容区域 - 填充剩余空间 */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 overflow-auto">
        <div className="w-full h-full flex items-center justify-center p-4">
          <img
            src={approvalProcessImg}
            alt="审批流程图"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}