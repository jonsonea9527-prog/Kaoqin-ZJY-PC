import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, Filter, RotateCcw } from 'lucide-react';
import emptyImage from '/assets/empty-state-box.png';
import { DateRangePicker } from './DateRangePicker';

interface ExecutionRecordDrawerProps {
  onClose: () => void;
}

// 执行结果筛选下拉
function FilterDropdown() {
  const btnRef = useRef<HTMLSpanElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const toggleMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (menuPos) {
      setMenuPos(null);
      return;
    }
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setMenuPos({ top: rect.bottom + 4, left: rect.left });
  }, [menuPos]);

  useEffect(() => {
    if (!menuPos) return;
    const handleClick = () => setMenuPos(null);
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuPos]);

  const options = ['全部', '成功', '失败'];

  return (
    <>
      <span
        ref={btnRef}
        onClick={toggleMenu}
        className="cursor-pointer transition-colors hover:text-[#0089FF]"
        style={{ color: selected ? '#0089FF' : '#86909C', display: 'flex', alignItems: 'center' }}
      >
        <Filter className="w-3.5 h-3.5" />
      </span>
      {menuPos && createPortal(
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: menuPos.top,
            left: menuPos.left,
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              border: '1px solid #E5E6EB',
              padding: '4px 0',
              minWidth: '100px',
            }}
          >
            {options.map((opt) => (
              <div
                key={opt}
                className="cursor-pointer transition-colors hover:bg-[#F2F3F5]"
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  color: selected === opt ? '#0089FF' : '#1F2329',
                }}
                onClick={() => {
                  setSelected(opt === '全部' ? null : opt);
                  setMenuPos(null);
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export function ExecutionRecordDrawer({ onClose }: ExecutionRecordDrawerProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const stats = [
    { label: '累计执行', value: 0, bgColor: '#F2F3F5', textColor: '#1F2329', valueColor: '#1F2329' },
    { label: '执行成功', value: 0, bgColor: '#E8F8EF', textColor: '#00874C', valueColor: '#00874C' },
    { label: '执行失败', value: 0, bgColor: '#FFECE8', textColor: '#D9352A', valueColor: '#D9352A' },
  ];

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div
        className="fixed inset-0 z-[100]"
        style={{ backgroundColor: 'rgba(0,0,0,0)' }}
        onClick={onClose}
      />

      {/* 侧边栏 */}
      <div
        className="w-[490px] bg-white border-l border-gray-200 absolute right-0 top-0 bottom-0 z-[101]"
        style={{ borderRadius: '5px', display: 'flex', flexDirection: 'column' }}
      >
        {/* 面板头部 */}
        <div
          className="flex items-center justify-between"
          style={{ height: '44px', minHeight: '44px', padding: '0 16px', flexShrink: 0 }}
        >
          <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>
            执行记录
          </span>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 */}
        <div
          style={{
            flex: '1 1 0%',
            overflow: 'auto',
            padding: '12px 16px',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* 日期范围选择器 + 刷新按钮 */}
          <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              width="100%"
              height="32px"
              fontSize="13px"
            />
            <button
              className="flex items-center justify-center hover:bg-gray-100 rounded transition-colors flex-shrink-0"
              style={{ width: '32px', height: '32px', color: '#86909C' }}
              onClick={() => { setStartDate(''); setEndDate(''); }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* 统计卡片 */}
          <div className="flex gap-2" style={{ marginBottom: '12px' }}>
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex-1 rounded"
                style={{
                  backgroundColor: stat.bgColor,
                  padding: '10px 12px',
                  borderRadius: '6px',
                }}
              >
                <div style={{ fontSize: '13px', color: stat.textColor, marginBottom: '4px' }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: '20px', color: stat.valueColor, fontWeight: 600 }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* 表格区域 */}
          <div
            style={{
              flex: '1 1 0%',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid #E5E6EB',
              borderRadius: '6px',
              overflow: 'hidden',
            }}
          >
            {/* 表头 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F8F8F9',
                height: '40px',
                flexShrink: 0,
                borderBottom: '1px solid #E5E6EB',
              }}
            >
              <div
                className="flex items-center gap-1"
                style={{ width: '110px', padding: '0 12px', fontSize: '13px', color: '#86909C' }}
              >
                <span>执行结果</span>
                <FilterDropdown />
              </div>
              <div style={{ width: '130px', padding: '0 12px', fontSize: '13px', color: '#86909C' }}>
                执行时间
              </div>
              <div style={{ width: '80px', padding: '0 12px', fontSize: '13px', color: '#86909C' }}>
                版本
              </div>
              <div style={{ flex: 1, padding: '0 12px', fontSize: '13px', color: '#86909C' }}>
                操作
              </div>
            </div>

            {/* 表格内容 - 空状态 */}
            <div
              style={{
                flex: '1 1 0%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '300px',
              }}
            >
              <img
                src={emptyImage}
                alt="暂无内容"
                style={{ width: '140px', height: '140px', marginBottom: '12px' }}
              />
              <span style={{ fontSize: '14px', color: '#1F2329' }}>暂无内容</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}