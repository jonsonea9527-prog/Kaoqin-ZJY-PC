import { useState } from 'react';

interface PunchTimeRange {
  beforeMinutes: number;
  afterMinutes: number;
}

interface PunchTimeSettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  workTimeIndex: number;
  punchType: 'start' | 'end';
  initialRange?: PunchTimeRange;
  onConfirm: (range: PunchTimeRange) => void;
}

export function PunchTimeSettingModal({
  isOpen,
  onClose,
  workTimeIndex,
  punchType,
  initialRange = { beforeMinutes: 30, afterMinutes: 30 },
  onConfirm
}: PunchTimeSettingModalProps) {
  const [beforeMinutes, setBeforeMinutes] = useState(initialRange.beforeMinutes);
  const [afterMinutes, setAfterMinutes] = useState(initialRange.afterMinutes);

  const handleConfirm = () => {
    onConfirm({ beforeMinutes, afterMinutes });
    onClose();
  };

  const handleCancel = () => {
    setBeforeMinutes(initialRange.beforeMinutes);
    setAfterMinutes(initialRange.afterMinutes);
    onClose();
  };

  if (!isOpen) return null;

  const typeText = punchType === 'start' ? '上班' : '下班';
  const isUnified = workTimeIndex === -1;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      onClick={handleCancel}
    >
      <div 
        className="bg-white rounded-lg shadow-xl"
        style={{ width: '480px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题 */}
        <div 
          className="flex items-center justify-center border-b"
          style={{ 
            height: '56px',
            borderBottomColor: '#F0F0F0',
            fontSize: '16px',
            fontWeight: 500,
            color: '#262626'
          }}
        >
          {isUnified ? '设置打卡时间范围' : `设置${typeText}打卡时段`}
        </div>

        {/* 内容 */}
        <div style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', color: '#262626', marginBottom: '12px' }}>
              打卡时间范围
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '14px', color: '#262626' }}>
              <span>{isUnified ? '上下班' : typeText}时间前</span>
              <input
                type="number"
                value={beforeMinutes}
                onChange={(e) => setBeforeMinutes(parseInt(e.target.value) || 0)}
                min="0"
                max="1440"
                className="focus:outline-none focus:border-[#40A9FF] transition-colors"
                style={{
                  width: '80px',
                  height: '32px',
                  padding: '0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  textAlign: 'center'
                }}
              />
              <span>分钟 至 {isUnified ? '上下班' : typeText}时间后</span>
              <input
                type="number"
                value={afterMinutes}
                onChange={(e) => setAfterMinutes(parseInt(e.target.value) || 0)}
                min="0"
                max="1440"
                className="focus:outline-none focus:border-[#40A9FF] transition-colors"
                style={{
                  width: '80px',
                  height: '32px',
                  padding: '0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  textAlign: 'center'
                }}
              />
              <span>分钟</span>
            </div>
          </div>

          {/* 提示信息 */}
          <div 
            style={{
              padding: '12px',
              backgroundColor: '#FFF7E6',
              borderRadius: '4px',
              border: '1px solid #FFE7BA'
            }}
          >
            <div style={{ fontSize: '14px', color: '#D46B08', marginBottom: '4px' }}>
              温馨提示
            </div>
            <div style={{ fontSize: '12px', color: '#8C8C8C', lineHeight: '1.5' }}>
              {isUnified 
                ? '该设置将应用于所有上下班打卡时间。打卡时段外打卡不计入考勤。例如：上下班时间为09:00和18:00，设置前30分钟后30分钟，则上班有效打卡时间为08:30-09:30，下班有效打卡时间为17:30-18:30。'
                : `打卡时段外打卡不计入考勤。例如：${typeText}时间为09:00，设置前30分钟后30分钟，则有效打卡时间为08:30-09:30。`
              }
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div 
          className="flex items-center justify-center gap-2 border-t"
          style={{ 
            padding: '16px 24px',
            borderTopColor: '#F0F0F0'
          }}
        >
          <button
            onClick={handleCancel}
            className="hover:bg-[#FAFAFA] transition-colors"
            style={{
              height: '32px',
              padding: '0 24px',
              border: '1px solid #D9D9D9',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#262626',
              backgroundColor: 'transparent'
            }}
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="transition-colors"
            style={{
              height: '32px',
              padding: '0 24px',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#FFFFFF',
              backgroundColor: '#1890FF'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}