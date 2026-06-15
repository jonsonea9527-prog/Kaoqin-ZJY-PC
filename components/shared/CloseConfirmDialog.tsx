import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';

interface CloseConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  message?: string;
}

export function CloseConfirmDialog({ 
  open, 
  onOpenChange, 
  onConfirm, 
  message = "你修改的设置尚未保存，确定要离开吗？" 
}: CloseConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="p-0 gap-0 border-none shadow-[0_4px_12px_rgba(0,0,0,0.15)] [&>button]:hidden"
        style={{ 
          width: '416px', 
          height: '142px', 
          maxWidth: '416px',
          borderRadius: '10px'
        }}
        overlayClassName="bg-[rgba(0,0,0,0.45)]"
        overlayTopOffset={65}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">确认关闭</DialogTitle>
        <DialogDescription className="sr-only">{message}</DialogDescription>

        <div className="flex flex-col justify-between h-full pt-8 px-8 pb-6">
          <div className="flex items-start gap-3">
            <span className="shrink-0 text-[#FAAD14]" style={{ width: '22px', height: '22px', display: 'flex', alignItems: 'center' }}>
              <svg viewBox="64 64 896 896" focusable="false" data-icon="exclamation-circle" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path><path d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"></path></svg>
            </span>
            <span style={{ fontSize: '16px', color: '#171A1D', lineHeight: '22px', fontWeight: 500 }}>
              {message}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button 
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-center transition-colors hover:bg-gray-100"
              style={{ 
                width: '63px', 
                height: '32px', 
                borderRadius: '4px',
                border: '1px solid #D9D9D9',
                backgroundColor: '#FFFFFF',
                fontSize: '14px',
                color: '#171A1D',
                cursor: 'pointer'
              }}
            >
              取消
            </button>
            <button 
              onClick={onConfirm}
              className="flex items-center justify-center transition-colors hover:opacity-90"
              style={{ 
                width: '63px', 
                height: '32px', 
                borderRadius: '4px',
                backgroundColor: '#29A2FF',
                fontSize: '14px',
                color: '#FFFFFF',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              确定
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}