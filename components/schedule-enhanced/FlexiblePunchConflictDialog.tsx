interface FlexiblePunchConflictDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function FlexiblePunchConflictDialog({
  isOpen,
  onConfirm,
  onCancel
}: FlexiblePunchConflictDialogProps) {
  if (!isOpen) return null;

  // 事件处理函数 - 遮罩层交互
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCancel();
  };

  // 事件处理函数 - 内容区域交互
  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="fixed inset-0 z-[10002] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', pointerEvents: 'auto' }}
      onMouseDown={handleOverlayInteraction}
      onMouseUp={handleOverlayInteraction}
      onClick={handleOverlayClick}
      onPointerDown={handleOverlayInteraction}
      onPointerUp={handleOverlayInteraction}
      onTouchStart={handleOverlayInteraction}
      onTouchEnd={handleOverlayInteraction}
    >
      <div 
        className="bg-white rounded-lg shadow-xl"
        style={{ width: '416px', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        {/* 内容区域 */}
        <div style={{ padding: '24px 24px 16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            {/* 警告图标 */}
            <svg 
              width="22" 
              height="22" 
              viewBox="64 64 896 896" 
              style={{ flexShrink: 0, marginTop: '2px' }}
            >
              <path 
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z" 
                fill="#FAAD14"
              />
              <path 
                d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z" 
                fill="#FAAD14"
              />
            </svg>
            
            {/* 文本内容 */}
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontSize: '16px', 
                fontWeight: 500, 
                color: '#262626',
                marginBottom: '8px'
              }}>
                确认开启？
              </div>
              <div style={{ 
                fontSize: '14px', 
                color: '#595959',
                lineHeight: '1.5'
              }}>
                开启后，已设置的「允许晚到晚走、早到早走」将被取消，因为这两种弹性规则，只能选择一种
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div 
          style={{ 
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            padding: '0 24px 24px 24px'
          }}
        >
          <button
            onClick={onCancel}
            className="hover:bg-[#FAFAFA] transition-colors"
            style={{
              height: '32px',
              padding: '0 15px',
              border: '1px solid #D9D9D9',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#262626',
              backgroundColor: 'transparent'
            }}
          >
            取 消
          </button>
          <button
            onClick={onConfirm}
            className="transition-colors"
            style={{
              height: '32px',
              padding: '0 15px',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#FFFFFF',
              backgroundColor: '#1890FF'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
          >
            开 启
          </button>
        </div>
      </div>
    </div>
  );
}