import { X, Plus } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface HolidayTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  holidayTypes: string[];
  onHolidayTypesChange: (types: string[]) => void;
  defaultTypes: string[];
}

export function HolidayTypeDialog({
  open,
  onOpenChange,
  holidayTypes,
  onHolidayTypesChange,
  defaultTypes
}: HolidayTypeDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [isAddingType, setIsAddingType] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 删除自定义类型
  const deleteCustomType = (type: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onHolidayTypesChange(holidayTypes.filter(t => t !== type));
  };

  // 添加自定义类型
  const handleAddCustomType = () => {
    if (newTypeName.trim() && !holidayTypes.includes(newTypeName.trim())) {
      onHolidayTypesChange([...holidayTypes, newTypeName.trim()]);
      setNewTypeName('');
      setIsAddingType(false);
    }
  };

  // 判断是否为默认类型
  const isDefaultType = (type: string) => defaultTypes.includes(type);

  if (!mounted || !open) return null;

  const content = (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* 对话框遮罩 */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          zIndex: 10000
        }}
        onClick={() => onOpenChange(false)}
      />
      
      {/* 对话框内容 */}
      <div 
        style={{
          position: 'relative',
          width: '540px',
          maxHeight: '80vh',
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          zIndex: 10001,
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 对话框标题 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #E8E8E8' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#333333' }}>设置节假日类型</h2>
        </div>

        {/* 对话框内容 */}
        <div style={{ padding: '24px', maxHeight: '60vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {holidayTypes.map(type => (
              <div
                key={type}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  backgroundColor: '#F5F5F5',
                  color: '#000000',
                  fontSize: '14px',
                  borderRadius: '4px'
                }}
              >
                <span>{type}</span>
                {!isDefaultType(type) && (
                  <button
                    onClick={(e) => deleteCustomType(type, e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      color: '#8C8C8C'
                    }}
                    className="hover:text-red-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            {/* 添加自定义类型 */}
            {isAddingType ? (
              <Input
                placeholder="请输入类型名称"
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddCustomType();
                  } else if (e.key === 'Escape') {
                    setIsAddingType(false);
                    setNewTypeName('');
                  }
                }}
                onBlur={() => {
                  if (newTypeName.trim()) {
                    handleAddCustomType();
                  } else {
                    setIsAddingType(false);
                  }
                }}
                maxLength={30}
                style={{
                  height: '32px',
                  width: '160px',
                  padding: '6px 12px',
                  fontSize: '14px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px'
                }}
                className="focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            ) : (
              <button
                onClick={() => setIsAddingType(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  fontSize: '14px',
                  color: '#8C8C8C',
                  border: '1px dashed #D9D9D9',
                  borderRadius: '4px',
                  backgroundColor: '#FFFFFF',
                  cursor: 'pointer'
                }}
                className="hover:border-blue-500 hover:text-blue-600"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加类型</span>
              </button>
            )}
          </div>
        </div>

        {/* 对话框底部按钮 */}
        <div 
          style={{ 
            padding: '12px 24px', 
            borderTop: '1px solid #E8E8E8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px'
          }}
        >
          <Button
            onClick={() => onOpenChange(false)}
            style={{
              width: '64px',
              height: '32px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #D9D9D9',
              color: '#000000',
              borderRadius: '4px',
              fontSize: '14px'
            }}
            className="hover:bg-gray-50"
          >
            取消
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            style={{
              width: '64px',
              height: '32px',
              backgroundColor: '#0089FF',
              color: '#FFFFFF',
              borderRadius: '4px',
              fontSize: '14px',
              border: 'none'
            }}
            className="hover:bg-[#29A2FF]"
          >
            确定
          </Button>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
