import { Share2, Copy, Download, Bookmark, FileEdit, Trash2, X, GitMerge } from 'lucide-react';

interface MultiSelectActionBarProps {
  inputHeight: number;
  onClose: () => void;
}

export function MultiSelectActionBar({ inputHeight, onClose }: MultiSelectActionBarProps) {
  const actions = [
    { icon: Share2, label: '逐条转发', onClick: () => console.log('逐条转发') },
    { icon: GitMerge, label: '合并转发', onClick: () => console.log('合并转发') },
    { icon: Copy, label: '复制', onClick: () => console.log('复制') },
    { icon: Download, label: '保存图片', onClick: () => console.log('保存图片') },
    { icon: Bookmark, label: '收藏', onClick: () => console.log('收藏') },
    { icon: FileEdit, label: '便签', onClick: () => console.log('便签') },
    { icon: Trash2, label: '删除', onClick: () => console.log('删除') },
  ];

  return (
    <div
      className="absolute bg-[#F5F7FB] flex items-center justify-center"
      style={{
        left: '0px',
        right: '0px',
        top: '42px',
        bottom: '0px',
        transition: 'all 0.3s ease',
        zIndex: 30,
      }}
    >
      {/* Border line - positioned absolutely to start from container's left edge (compensate for parent's 10px left offset) */}
      <div 
        className="absolute top-0 h-[1px] bg-gray-300"
        style={{
          left: '-10px',
          right: '-16px'
        }}
      />
      {/* Action Icons - Centered */}
      <div className="flex items-center gap-8">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-[45px] h-[45px] bg-white rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors">
              <action.icon className="w-5 h-5 text-gray-600 group-hover:text-gray-800" />
            </div>
            <span style={{ fontSize: '12px' }} className="text-gray-700">
              {action.label}
            </span>
          </button>
        ))}
        
        {/* Close Button - 30px gap after delete button */}
        <button
          onClick={onClose}
          className="hover:opacity-70 transition-opacity flex items-center justify-center"
          style={{ marginLeft: '30px', paddingTop: '14px' }}
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
