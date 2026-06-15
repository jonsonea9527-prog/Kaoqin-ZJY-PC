import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription } from './alert-dialog';

interface DeleteConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  itemName: string;
  onConfirm: () => void;
}

/**
 * 标准删除确认弹窗组件
 * 
 * 特性：
 * - 弹窗尺寸：416px × 142px
 * - 内边距：32px 32px 24px 32px
 * - 黄色SVG感叹号图标（22×22，颜色：#FAAD14）
 * - 文案：16px 黑色加粗
 * - 取消/确认按钮，圆角 5px
 * - 遮罩层从顶部 65px 开始
 * 
 * @param open - 弹窗打开状态
 * @param onOpenChange - 状态改变回调
 * @param title - 标题文本（如："是否删除补卡规则"）
 * @param itemName - 项目名称（会加引号显示）
 * @param onConfirm - 确认删除回调
 */
export function DeleteConfirmationDialog({ 
  open, 
  onOpenChange, 
  title, 
  itemName, 
  onConfirm 
}: DeleteConfirmationDialogProps) {
  
  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent 
        style={{ 
          width: '416px', 
          minHeight: '142px',
          padding: '0',
          borderRadius: '8px'
        }}
        className="[&>button]:hidden" // 隐藏默认关闭按钮
        aria-describedby="delete-confirmation-description"
      >
        {/* 隐藏的标题，用于可访问性 */}
        <AlertDialogTitle style={{ display: 'none' }}>删除确认</AlertDialogTitle>
        <AlertDialogDescription style={{ display: 'none' }} id="delete-confirmation-description">
          {title}"{itemName}"
        </AlertDialogDescription>
        
        <div style={{ padding: '32px 32px 24px 32px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            {/* 黄色圆圈感叹号图标 */}
            <div style={{ flexShrink: 0, marginTop: '2px' }}>
              <svg 
                t="1768982696831" 
                className="icon" 
                viewBox="0 0 1024 1024" 
                version="1.1" 
                xmlns="http://www.w3.org/2000/svg" 
                width="22" 
                height="22"
              >
                <path 
                  d="M959.256366 512C959.256366 264.98713 759.01287 64.743634 512 64.743634 264.98713 64.743634 64.743634 264.98713 64.743634 512 64.743634 759.01287 264.98713 959.256366 512 959.256366 759.01287 959.256366 959.256366 759.01287 959.256366 512L959.256366 512 959.256366 512 959.256366 512 959.256366 512 959.256366 512ZM117.36203 512C117.36203 294.047467 294.047467 117.36203 512 117.36203 729.952533 117.36203 906.63797 294.047467 906.63797 512 906.63797 729.952533 729.952533 906.63797 512 906.63797 294.047467 906.63797 117.36203 729.952533 117.36203 512L117.36203 512 117.36203 512 117.36203 512 117.36203 512 117.36203 512Z" 
                  fill="#FAAD14"
                />
                <path 
                  d="M484.457558 599.560299C484.457558 622.580963 495.008537 634.091122 516.110812 634.091122 537.213087 634.091122 547.764066 622.580963 547.764066 599.560299L547.764066 280.150193C547.764066 257.129529 537.213087 245.61937 516.110812 245.61937 495.008537 245.61937 484.457558 257.129529 484.457558 280.150193L484.457558 599.560299ZM478.702421 740.561158C480.62081 763.581821 493.090149 775.091981 516.110812 775.091981 539.131476 775.091981 551.600815 763.581821 553.519203 740.561158 551.600815 717.540494 539.131476 705.071155 516.110812 703.152767 493.090149 705.071155 480.62081 717.540494 478.702421 740.561158L478.702421 740.561158Z" 
                  fill="#FAAD14"
                />
              </svg>
            </div>
            
            {/* 文案内容 */}
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontSize: '16px', 
                color: '#000000',
                fontWeight: 'bold',
                lineHeight: '22px',
                marginBottom: '24px'
              }}>
                {title}"{itemName}"
              </div>
              
              {/* 按钮区域 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  onClick={() => onOpenChange(false)}
                  style={{
                    width: '64px',
                    height: '32px',
                    border: '1px solid #D9D9D9',
                    borderRadius: '5px',
                    backgroundColor: '#FFFFFF',
                    color: '#000000',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#40A9FF'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#D9D9D9'}
                >
                  取消
                </button>
                <button
                  onClick={handleConfirm}
                  style={{
                    width: '64px',
                    height: '32px',
                    border: 'none',
                    borderRadius: '5px',
                    backgroundColor: '#0089FF',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                >
                  确认
                </button>
              </div>
            </div>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}