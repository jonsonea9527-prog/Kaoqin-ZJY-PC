import { createPortal } from 'react-dom';

const CONFIRM_ICON = (
  <svg
    className="flex-shrink-0"
    width="22"
    height="22"
    viewBox="0 0 1024 1024"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <path
      d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429"
      fill="#FAAD14"
    />
  </svg>
);

export interface UnsavedChangesConfirmDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  message?: string;
  zIndex?: number;
}

/**
 * 未保存离开确认弹窗（对齐 antd Modal.confirm 尺寸与样式）
 * - 宽度 416px，内容区 padding: 32px 32px 24px
 * - 标题 16px，颜色 rgba(0,0,0,0.85)
 * - 按钮高 32px，左右 padding 15px
 */
export function UnsavedChangesConfirmDialog({
  open,
  onCancel,
  onConfirm,
  message = '你修改的设置尚未保存，确定要离开吗？',
  zIndex = 10002,
}: UnsavedChangesConfirmDialogProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex }}
        onClick={onCancel}
        onMouseDown={(e) => e.preventDefault()}
      />
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl"
        style={{ width: '416px', borderRadius: '8px', zIndex: zIndex + 1 }}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '32px 32px 24px' }}>
          <div className="flex items-start" style={{ gap: '16px' }}>
            {CONFIRM_ICON}
            <span
              className="flex-1 ant-modal-confirm-title"
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: 'rgba(0, 0, 0, 0.85)',
                lineHeight: '22px',
                wordBreak: 'break-all',
                whiteSpace: 'normal',
              }}
            >
              {message}
            </span>
          </div>
          <div
            className="flex items-center justify-end ant-modal-confirm-btns"
            style={{ marginTop: '24px', gap: '8px' }}
          >
            <button
              type="button"
              onClick={onCancel}
              className="ant-btn hover:bg-[#FAFAFA] transition-colors"
              style={{
                height: '32px',
                padding: '0 15px',
                border: '1px solid #D9D9D9',
                borderRadius: '4px',
                fontSize: '14px',
                color: 'rgba(0, 0, 0, 0.85)',
                backgroundColor: '#FFFFFF',
              }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="ant-btn ant-btn-primary transition-colors"
              style={{
                height: '32px',
                padding: '0 15px',
                border: 'none',
                borderRadius: '4px',
                fontSize: '14px',
                color: '#FFFFFF',
                backgroundColor: '#1890FF',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#40A9FF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1890FF';
              }}
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
