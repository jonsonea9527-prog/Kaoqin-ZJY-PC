import { createPortal } from 'react-dom';

interface ConfirmDialogProps {
  isOpen: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  showIcon?: boolean; // 是否显示蓝色 i 图标
  showWarningIcon?: boolean; // 是否显示黄色警告图标
  singleButton?: boolean; // 是否只显示一个按钮
  usePortal?: boolean; // 是否通过 Portal 渲染到 body（用于侧边栏上层弹窗）
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = '确定',
  cancelText = '取消',
  showIcon = false,
  showWarningIcon = false,
  singleButton = false,
  usePortal = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const content = (
    <div 
      className={`fixed inset-0 flex items-center justify-center`}
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.45)', 
        top: '65px',
        zIndex: usePortal ? 10002 : 1020,
        pointerEvents: 'auto'
      }}
      onClick={onCancel}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div 
        className="bg-white shadow-xl"
        style={{ width: '416px', height: title ? 'auto' : '142px', borderRadius: '10px', pointerEvents: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题（如果有） */}
        {title && (
          <div 
            className="border-b"
            style={{ 
              padding: '16px 24px',
              borderBottomColor: '#F0F0F0',
              fontSize: '16px',
              fontWeight: 500,
              color: '#262626'
            }}
          >
            {title}
          </div>
        )}

        {/* 内容 */}
        <div style={{ padding: '32px 32px 24px' }}>
          <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
            {showWarningIcon && (
              <svg 
                className="flex-shrink-0"
                width="22" 
                height="22" 
                viewBox="0 0 1024 1024" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
              </svg>
            )}
            {showIcon && (
              <svg 
                className="flex-shrink-0 mt-0.5"
                width="16" 
                height="16" 
                viewBox="0 0 1024 1024" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M512 64a448 448 0 1 1 0 896A448 448 0 0 1 512 64z m0 71.972571a375.954286 375.954286 0 1 0 0 752.054858A375.954286 375.954286 0 0 0 512 135.972571z m35.181714 266.020572c12.361143 0 21.796571 2.486857 28.672 8.045714 7.314286 5.997714 11.044571 14.043429 11.044572 23.917714 0 10.971429-11.190857 52.589714-33.060572 123.172572l-4.096 13.677714C517.778286 676.498286 512.731429 698.514286 512.731429 720.384c0 3.510857 0.731429 6.070857 2.194285 7.68 1.462857 1.755429 2.340571 2.340571 2.706286 2.340571 8.265143 0 35.766857-20.333714 78.262857-59.245714l8.777143 0.146286 19.456 18.944-0.146286 9.289143-2.779428 2.56c-45.568 41.691429-77.677714 67.584-98.889143 79.213714l-1.682286 0.877714c-21.357714 11.702857-39.058286 17.773714-53.248 17.773715a44.324571 44.324571 0 0 1-32.914286-12.726858 49.371429 49.371429 0 0 1-11.922285-34.596571c0-42.130286 13.531429-97.645714 64.219428-257.243429a57.197714 57.197714 0 0 0 3.291429-17.92V476.891429c0-2.56-0.438857-2.706286-2.852572-2.706286a41.179429 41.179429 0 0 0-19.748571 6.802286l-0.512 0.219428c-7.972571 4.900571-25.380571 20.260571-55.808 49.005714l-8.265143 0.438858-22.089143-16.822858-0.731428-9.508571 2.048-2.194286c33.572571-35.84 63.634286-61.001143 91.209143-76.288 28.525714-15.872 53.174857-23.844571 73.874285-23.844571z m51.565715-157.988572c11.776 0 22.162286 4.169143 30.134857 12.141715 8.045714 7.972571 12.141714 18.285714 12.141714 30.866285a64.658286 64.658286 0 0 1-17.554286 41.910858 51.2 51.2 0 0 1-39.131428 18.505142 40.448 40.448 0 0 1-29.622857-12.141714 43.373714 43.373714 0 0 1-12.141715-31.670857c0-16.676571 5.339429-30.427429 16.603429-42.276571a53.101714 53.101714 0 0 1 39.497143-17.334858z" fill="#1890FF" />
              </svg>
            )}
            <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>{message}</span>
          </div>
        </div>

        {/* 底部按钮 */}
        <div 
          className="flex items-center justify-end gap-2 border-t"
          style={{ 
            padding: '12px 16px',
            borderTopColor: '#F0F0F0'
          }}
        >
          {!singleButton && (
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
              {cancelText}
            </button>
          )}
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
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );

  if (usePortal) {
    return createPortal(content, document.body);
  }

  return content;
}
