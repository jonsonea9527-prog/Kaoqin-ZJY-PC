import { Search, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Person {
  id: string;
  name: string;
  avatar: string;
  avatarColor?: string;
}

// 导出 Person 类型供外部使用
export type { Person as SelectedPerson };

interface PersonSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPersons: Person[];
  onConfirm: (persons: Person[]) => void;
  multiple?: boolean; // 是否多选模式，默认为 true
  title?: string; // 弹窗标题
  minSelection?: number; // 最小选择数量，默认为 0
}

export function PersonSelectorModal({ isOpen, onClose, selectedPersons, onConfirm, multiple = true, title = "选择负责人", minSelection = 0 }: PersonSelectorModalProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [tempSelected, setTempSelected] = useState<Person[]>(selectedPersons || []);

  // 当弹窗打开时，同步选中数据实现回显
  useEffect(() => {
    if (isOpen) {
      setTempSelected(selectedPersons || []);
    }
  }, [isOpen, selectedPersons]);

  // 模拟人员列表数据
  const allPersons: Person[] = [
    { id: '1', name: '孙成', avatar: '孙', avatarColor: '#FFB800' },
    { id: '2', name: '左昊', avatar: '左昊', avatarColor: '#1890FF' },
    { id: '3', name: '齐亮', avatar: '齐亮', avatarColor: '#52C41A' },
    { id: '4', name: '杨帆', avatar: '杨帆', avatarColor: '#FA8C16' },
    { id: '5', name: '赵贵', avatar: '赵贵', avatarColor: '#722ED1' },
    { id: '6', name: '赵佳宇', avatar: '赵', avatarColor: '#FF6B4A' },
    { id: '7', name: '赵子强', avatar: '赵子', avatarColor: '#13C2C2' },
    { id: '8', name: '丫丫', avatar: '丫丫', avatarColor: '#EB2F96' },
    { id: '9', name: '赵金腾', avatar: '赵金', avatarColor: '#2F54EB' },
    { id: '10', name: '托尔斯泰', avatar: '斯泰', avatarColor: '#FA541C' },
    { id: '11', name: '孙苑馨', avatar: '苑馨', avatarColor: '#1890FF' },
    { id: '12', name: '李琴', avatar: '李琴', avatarColor: '#52C41A' },
    { id: '13', name: '樊蓉', avatar: '樊蓉', avatarColor: '#722ED1' },
    { id: '14', name: '蔡英俊', avatar: '蔡英', avatarColor: '#FA8C16' },
    { id: '15', name: '窦飘飘', avatar: '窦飘', avatarColor: '#13C2C2' },
    { id: '16', name: '吕巧英', avatar: '吕巧', avatarColor: '#EB2F96' },
    { id: '17', name: '李荣华', avatar: '李荣', avatarColor: '#2F54EB' },
  ];

  // 过滤人员列表
  const filteredPersons = allPersons.filter(person => 
    person.name.includes(searchKeyword)
  );

  const handleTogglePerson = (person: Person) => {
    if (multiple) {
      // 多选模式
      const isSelected = tempSelected.some(p => p.id === person.id);
      if (isSelected) {
        setTempSelected(tempSelected.filter(p => p.id !== person.id));
      } else {
        setTempSelected([...tempSelected, person]);
      }
    } else {
      // 单选模式
      const isSelected = tempSelected.some(p => p.id === person.id);
      if (isSelected) {
        setTempSelected([]);
      } else {
        setTempSelected([person]);
      }
    }
  };

  const handleRemovePerson = (personId: string) => {
    setTempSelected(tempSelected.filter(p => p.id !== personId));
  };

  const handleClearAll = () => {
    setTempSelected([]);
  };

  const handleConfirm = () => {
    if (tempSelected.length >= minSelection) {
      onConfirm(tempSelected);
      onClose();
    }
  };

  const handleCancel = () => {
    setTempSelected(selectedPersons);
    onClose();
  };

  if (!isOpen) return null;

  // 检查是否满足最小选择要求
  const isConfirmDisabled = tempSelected.length < minSelection;

  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleCancel();
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      {/* 遮罩层 */}
      <div 
        className="fixed left-0 right-0 bottom-0 z-[10100]"
        style={{ top: '65px', backgroundColor: 'rgba(0, 0, 0, 0.45)', pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}
        onMouseUp={handleOverlayInteraction}
        onClick={handleOverlayClick}
        onPointerDown={handleOverlayInteraction}
        onPointerUp={handleOverlayInteraction}
        onTouchStart={handleOverlayInteraction}
        onTouchEnd={handleOverlayInteraction}
      />

      {/* 弹窗 */}
      <div 
        className="fixed left-1/2 -translate-x-1/2 z-[10110]"
        style={{ top: 'calc(50% - 280.5px)', pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        <div 
          className="bg-white rounded-lg shadow-xl"
          style={{ width: '640px' }}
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
          {title}
        </div>

        {/* 主体内容 */}
        <div className="flex" style={{ height: '373px' }}>
          {/* 左侧：选择区域 */}
          <div 
            className="flex flex-col border-r"
            style={{ 
              width: '320px',
              borderRightColor: '#F0F0F0' 
            }}
          >
            {/* 选择标题 */}
            <div 
              style={{ 
                padding: '16px 20px 12px 20px',
                fontSize: '14px',
                color: '#8C8C8C'
              }}
            >
              选择
            </div>

            {/* 搜索框 */}
            <div style={{ padding: '0 20px 12px 20px' }}>
              <div 
                className="flex items-center overflow-hidden"
                style={{
                  width: '272px',
                  backgroundColor: '#F7F9FA',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                }}
              >
                <input
                  type="text"
                  placeholder="请输入"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="flex-1 focus:outline-none"
                  style={{
                    height: '30px',
                    padding: '0 12px',
                    border: 'none',
                    fontSize: '14px',
                    backgroundColor: 'transparent'
                  }}
                />
                <button
                  type="button"
                  className="flex items-center justify-center border-l hover:bg-gray-100 transition-colors"
                  style={{
                    width: '32px',
                    height: '30px',
                    borderLeft: '1px solid #D9D9D9',
                    backgroundColor: 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  <Search style={{ width: '14px', height: '14px', color: '#8C8C8C' }} />
                </button>
              </div>
            </div>

            {/* 人员列表 */}
            <div 
              className="overflow-y-auto"
              style={{ 
                height: '309px',
                padding: '0'
              }}
            >
              {filteredPersons.map((person) => {
                const isSelected = tempSelected.some(p => p.id === person.id);
                return (
                  <div
                    key={person.id}
                    className="flex items-center gap-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                    style={{ 
                      height: '52px',
                      padding: '0 20px',
                      backgroundColor: !multiple && isSelected ? '#E6F7FF' : 'transparent',
                    }}
                    onClick={() => handleTogglePerson(person)}
                  >
                    {/* 多选模式显示复选框，单选模式不显示 */}
                    {multiple && (
                      <label 
                        className="flex items-center justify-center cursor-pointer"
                        style={{ marginRight: '10px' }}
                      >
                        <span 
                          className="flex items-center justify-center"
                          style={{
                            width: '16px',
                            height: '16px',
                            border: isSelected ? '1px solid #1890FF' : '1px solid #D9D9D9',
                            borderRadius: '2px',
                            backgroundColor: isSelected ? '#1890FF' : '#FFFFFF',
                            transition: 'all 0.3s'
                          }}
                        >
                          {isSelected && (
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </span>
                      </label>
                    )}

                    {/* 头像 */}
                    <div
                      className="flex items-center justify-center rounded-full flex-shrink-0"
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: person.avatarColor || '#8C8C8C',
                        color: '#FFFFFF',
                        fontSize: '14px'
                      }}
                    >
                      {person.avatar}
                    </div>

                    {/* 姓名 */}
                    <span style={{ 
                      fontSize: '14px', 
                      color: !multiple && isSelected ? '#1890FF' : '#262626',
                      fontWeight: !multiple && isSelected ? 500 : 'normal'
                    }}>
                      {person.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 右侧：已选区域 */}
          <div 
            className="flex flex-col"
            style={{ width: '320px' }}
          >
            {/* 已选标题 */}
            <div 
              className="flex items-center justify-between"
              style={{ 
                padding: '16px 20px 12px 20px'
              }}
            >
              <span style={{ fontSize: '14px', color: '#8C8C8C' }}>
                已选 ({tempSelected.length})
              </span>
              {tempSelected.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="hover:underline"
                  style={{ fontSize: '14px', color: '#1890FF' }}
                >
                  清空
                </button>
              )}
            </div>

            {/* 已选人员列表 */}
            <div 
              className="overflow-y-auto"
              style={{ 
                height: '309px',
                padding: '0'
              }}
            >
              {tempSelected.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center gap-2.5"
                  style={{ 
                    height: '52px',
                    padding: '0 20px'
                  }}
                >
                  {/* 头像 */}
                  <div
                    className="flex items-center justify-center rounded-full flex-shrink-0"
                    style={{
                      width: '32px',
                      height: '32px',
                      backgroundColor: person.avatarColor || '#8C8C8C',
                      color: '#FFFFFF',
                      fontSize: '14px'
                    }}
                  >
                    {person.avatar}
                  </div>

                  {/* 姓名 */}
                  <span 
                    className="flex-1"
                    style={{ fontSize: '14px', color: '#262626' }}
                  >
                    {person.name}
                  </span>

                  {/* 删除按钮 */}
                  <button
                    onClick={() => handleRemovePerson(person.id)}
                    className="hover:opacity-80 transition-opacity"
                    style={{
                      width: '16px',
                      height: '16px',
                      padding: 0,
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <svg 
                      width="16" 
                      height="16" 
                      viewBox="0 0 16 16" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="8" cy="8" r="8" fill="#BFBFBF"/>
                      <path 
                        d="M11 5L5 11M5 5L11 11" 
                        stroke="white" 
                        strokeWidth="1.5" 
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div 
          className="flex items-center justify-center gap-2 border-t"
          style={{ 
            height: '64px',
            borderTopColor: '#F0F0F0',
            padding: '0 24px'
          }}
        >
          <button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className="transition-colors"
            style={{
              height: '32px',
              padding: '0 24px',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              color: '#FFFFFF',
              backgroundColor: isConfirmDisabled ? '#D9D9D9' : '#1890FF',
              cursor: isConfirmDisabled ? 'not-allowed' : 'pointer'
            }}
            onMouseEnter={(e) => {
              if (!isConfirmDisabled) {
                e.currentTarget.style.backgroundColor = '#40A9FF';
              }
            }}
            onMouseLeave={(e) => {
              if (!isConfirmDisabled) {
                e.currentTarget.style.backgroundColor = '#1890FF';
              }
            }}
          >
            确 定
          </button>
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
              backgroundColor: 'transparent',
              cursor: 'pointer'
            }}
          >
            取 消
          </button>
        </div>
      </div>
    </div>
    </>
  );
}