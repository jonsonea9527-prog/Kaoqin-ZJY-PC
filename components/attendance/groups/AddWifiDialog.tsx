import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../ui/dialog';
import { X } from 'lucide-react';
import { Button } from '../../ui/button';
import { toast } from 'sonner';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '../../ui/hover-card';
import exampleImage from '/assets/bssid-guide.png';

interface AddWifiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (wifi: { name: string; bssid: string }) => void;
}

export function AddWifiDialog({ open, onOpenChange, onConfirm }: AddWifiDialogProps) {
  const [name, setName] = useState('');
  const [bssid, setBssid] = useState('');

  const handleClose = () => {
    setName('');
    setBssid('');
    onOpenChange(false);
  };

  const handleConfirm = () => {
    if (name && bssid) {
      // 验证 BSSID 格式: 6个两位字符和:间隔 (例如 02:10:18:02:40:7b)
      const macRegex = /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/;
      if (!macRegex.test(bssid)) {
        toast.custom((t) => (
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded shadow-[0_3px_6px_-4px_rgba(0,0,0,0.12),0_6px_16px_0_rgba(0,0,0,0.08),0_9px_28px_8px_rgba(0,0,0,0.05)] border border-gray-100 pointer-events-auto mt-4">
            <div className="w-[16px] h-[16px] rounded-full bg-[#ff4d4f] flex items-center justify-center flex-shrink-0">
              <X className="w-2.5 h-2.5 text-white" strokeWidth={3} />
            </div>
            <span className="text-sm text-[rgba(0,0,0,0.88)]">请输入正确MAC地址 格式如 02:10:18:02:40:7b</span>
          </div>
        ), {
          position: 'top-center',
          duration: 3000,
        });
        return;
      }

      onConfirm({ name, bssid });
      handleClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[520px] max-w-[520px] p-0 gap-0">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <DialogTitle className="text-base font-medium text-gray-900">
            添加办公 Wi-Fi
          </DialogTitle>
        </div>
        <DialogDescription className="sr-only">
          添加办公 Wi-Fi 设置
        </DialogDescription>

        <div className="p-6">
          <div className="space-y-6">
            <div className="flex items-center">
              <label htmlFor="wifi-name" className="w-[100px] text-right text-sm text-gray-700 mr-4">
                名称：
              </label>
              <div className="flex-1">
                <input
                  id="wifi-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="最多不超过15个字"
                  maxLength={15}
                  className="w-full h-8 px-3 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="flex items-center">
              <label htmlFor="wifi-bssid" className="w-[100px] text-right text-sm text-gray-700 mr-4">
                BSSID地址：
              </label>
              <div className="flex-1">
                <input
                  id="wifi-bssid"
                  type="text"
                  value={bssid}
                  onChange={(e) => setBssid(e.target.value)}
                  placeholder="例子：02:10:18:02:40:7b"
                  className="w-full h-8 px-3 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pl-[0px] p-[0px]">
            <div className="text-[14px] text-[rgba(24,28,31,0.6)] leading-[22px]">
              <div>说明: </div>
              <div>1. 名称尽量保持与考勤 Wi-Fi 名称一致，避免员工产生误解</div>
              <div>
                2. BSSID = 无线网络路由器的 MAC 地址{' '}
                <HoverCard openDelay={0} closeDelay={0}>
                  <HoverCardTrigger asChild>
                    <button 
                      type="button"
                      className="text-blue-500 hover:text-blue-600 inline-block align-baseline text-[14px]"
                    >
                      如何查看 BSSID 地址
                    </button>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-auto p-0 border-none bg-transparent shadow-none mb-2" side="top" align="center">
                    <img src={exampleImage} alt="如何查看 BSSID 地址" className="max-w-[500px] shadow-lg rounded-lg" />
                  </HoverCardContent>
                </HoverCard>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50/50">
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-8 px-4 text-sm font-normal rounded-[5px]"
          >
            取消
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!name || !bssid}
            className="h-8 px-4 text-sm font-normal bg-blue-600 hover:bg-blue-700 text-white rounded-[5px]"
          >
            确定
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}