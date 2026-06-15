import { CreateErrorMonitorModal } from './CreateErrorMonitorModal';
import type { SelectedPerson } from './CreateErrorMonitorModal';

export interface MonitorItem {
  id: string;
  name: string;
  flowList: string[];
  notifyPerson: SelectedPerson[];
  notifyMessage: string;
  needErrorReason: boolean;
  noticeFrequency: number;
  enabled: boolean;
  updatedTime: string;
}

interface EditErrorMonitorModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: (data: {
    name: string;
    flowList: string[];
    notifyPerson: SelectedPerson[];
    notifyMessage: string;
    needErrorReason: boolean;
    noticeFrequency: number;
  }) => void;
  monitorData: MonitorItem | null;
  processList?: string[];
}

export function EditErrorMonitorModal({ visible, onClose, onConfirm, monitorData, processList }: EditErrorMonitorModalProps) {
  const initialData = monitorData
    ? {
        name: monitorData.name,
        flowList: monitorData.flowList,
        notifyPerson: monitorData.notifyPerson,
        notifyMessage: monitorData.notifyMessage,
        needErrorReason: monitorData.needErrorReason,
        noticeFrequency: monitorData.noticeFrequency,
      }
    : undefined;

  return (
    <CreateErrorMonitorModal
      visible={visible}
      onClose={onClose}
      onConfirm={onConfirm}
      processList={processList}
      title="编辑错误监控"
      initialData={initialData}
    />
  );
}
