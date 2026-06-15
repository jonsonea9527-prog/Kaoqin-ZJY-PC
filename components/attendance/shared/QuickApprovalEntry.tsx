import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import qrCodeImage from "/assets/quick-approval-overtime-qr.png";

interface ApprovalButton {
  id: number;
  label: string;
  icon: React.ReactNode;
}

interface QuickApprovalEntryProps {
  title?: string;
  buttons?: ApprovalButton[];
}

export function QuickApprovalEntry({ 
  title = '员工可以通过以下审批单提交加班申请',
  buttons
}: QuickApprovalEntryProps) {
  const [hoveredApprovalButton, setHoveredApprovalButton] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // 默认加班审批按钮
  const defaultButtons: ApprovalButton[] = [
    {
      id: 0,
      label: '加班',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    },
    {
      id: 1,
      label: '加班套件',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    },
    {
      id: 2,
      label: '副本加班W',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    },
    {
      id: 3,
      label: '加班0324',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    },
    {
      id: 4,
      label: '可代',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    },
    {
      id: 5,
      label: '加班test（小海绵管理的）测试标题长度测试标题长度测试标题长度测试标题长度测试标题长度',
      icon: (
        <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
          <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
          <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
        </svg>
      )
    }
  ];

  const approvalButtons = buttons || defaultButtons;

  // 计算悬浮窗位置
  const handleMouseEnter = (index: number) => {
    setHoveredApprovalButton(index);
    const buttonElement = buttonRefs.current[index];
    if (buttonElement) {
      const rect = buttonElement.getBoundingClientRect();
      setTooltipPosition({
        top: rect.top - 8, // 按钮上方，8px间距
        left: rect.left + rect.width / 2, // 水平居中
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredApprovalButton(null);
  };

  return (
    <div style={{ marginLeft: '20px', marginRight: '20px', marginTop: '12px', marginBottom: '150px' }}>
      <div style={{ backgroundColor: '#F1F2F3', padding: '12px 16px', borderRadius: '8px' }}>
        <div style={{ fontSize: '14px', margin: '6px 0', color: '#000000' }}>
          {title}
        </div>
        <div className="flex flex-wrap gap-2">
          {approvalButtons.map((button, index) => (
            <div key={button.id} className="relative">
              <button 
                ref={(el) => { buttonRefs.current[index] = el; }}
                className="bg-white border border-gray-300 rounded flex items-center hover:bg-gray-50" 
                style={{ minHeight: '32px', padding: '5px 16px' }}
                onMouseEnter={() => handleMouseEnter(index)}
                onMouseLeave={handleMouseLeave}
              >
                {button.icon}
                <span className="text-sm text-gray-700" style={{ wordBreak: 'break-word' }}>{button.label}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 使用 Portal 渲染悬浮窗到 body */}
      {hoveredApprovalButton !== null && createPortal(
        <div 
          className="fixed bg-white rounded-lg shadow-lg"
          style={{ 
            width: '192px', 
            padding: '12px 16px',
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            transform: 'translate(-50%, -100%)',
            zIndex: 9999,
            pointerEvents: 'none'
          }}
        >
          <img 
            src={qrCodeImage} 
            alt="QR Code" 
            className="mx-auto mb-2"
            style={{ width: '160px', height: '160px' }}
          />
          <p className="text-xs text-center text-gray-600">
            手机端可用钉钉扫码申请
          </p>
          {/* 小三角箭头 */}
          <div 
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: '100%',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid white',
              filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.1))'
            }}
          />
        </div>,
        document.body
      )}
    </div>
  );
}
