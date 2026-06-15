import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Checkbox } from '../../ui/checkbox';
import { createPortal } from 'react-dom';

interface ConflictMember {
  id: string;
  name: string;
  currentGroup: string;
}

interface ConflictMembersDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
  members: ConflictMember[];
  title?: string;
  showCheckboxes?: boolean;
}

export function ConflictMembersDialog({
  isOpen,
  onClose,
  onConfirm,
  members,
  title = '在此考勤组人员',
  showCheckboxes = true
}: ConflictMembersDialogProps) {
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  if (!isOpen) return null;

  const totalPages = Math.ceil(members.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentMembers = members.slice(startIndex, endIndex);

  const handleToggleMember = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) 
        ? prev.filter(memberId => memberId !== id)
        : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedMembers.length === members.length) {
      // 取消全选
      setSelectedMembers([]);
    } else {
      // 全选所有成员
      setSelectedMembers(members.map(m => m.id));
    }
  };

  const isAllSelected = members.length > 0 && selectedMembers.length === members.length;

  const handleConfirm = () => {
    onConfirm(selectedMembers);
    setSelectedMembers([]);
    setCurrentPage(1);
  };

  const handleClose = () => {
    onClose();
    // 注意：不清空selectedMembers，因为取消时需要保留选择状态
  };

  const dialogContent = (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 bg-black/50"
        style={{ zIndex: 99999, pointerEvents: 'auto' }}
        onClick={handleClose}
      />
      
      {/* 弹窗 */}
      <div 
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-lg" 
        style={{ width: '520px', zIndex: 100000, pointerEvents: 'auto' }}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl text-gray-900">{title}</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容区 */}
        <div className="px-6 py-4" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
          {/* 说明文字 - 只在有多选框时显示 */}
          {showCheckboxes && (
            <p className="text-sm text-gray-700 mb-4">
              以下成员已加入其他考勤组，请选择是否加入此考勤组
            </p>
          )}

          {/* 表格容器 - 可滚动 */}
          <div className="flex-1 overflow-auto" style={{ minHeight: 0 }}>
            {/* 表格 */}
            <div className="border border-gray-200 rounded">
              {/* 表头 */}
              <div className={showCheckboxes ? "grid grid-cols-[48px_1fr_1fr] bg-gray-50 border-b border-gray-200" : "grid grid-cols-[1fr_1fr] bg-gray-50 border-b border-gray-200"}>
                {showCheckboxes && (
                  <div className="px-4 py-3">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleToggleAll}
                    />
                  </div>
                )}
                <div className="px-4 py-3 text-sm text-gray-600">姓名</div>
                <div className="px-4 py-3 text-sm text-gray-600">所在考勤组</div>
              </div>

              {/* 表格内容 */}
              <div className="divide-y divide-gray-200">
                {currentMembers.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">
                    暂无数据
                  </div>
                ) : (
                  currentMembers.map((member) => {
                    const isSelected = selectedMembers.includes(member.id);
                    return (
                      <div 
                        key={member.id}
                        className={showCheckboxes ? "grid grid-cols-[48px_1fr_1fr] transition-colors cursor-pointer" : "grid grid-cols-[1fr_1fr] transition-colors"}
                        style={{
                          backgroundColor: isSelected ? '#E6F7FF' : 'transparent'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.backgroundColor = '#F5F5F5';
                          } else {
                            e.currentTarget.style.backgroundColor = '#DCF4FF';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isSelected ? '#E6F7FF' : 'transparent';
                        }}
                        onClick={showCheckboxes ? () => handleToggleMember(member.id) : undefined}
                      >
                        {showCheckboxes && (
                          <div className="px-4 py-3 flex items-center justify-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleMember(member.id)}
                            />
                          </div>
                        )}
                        <div className="px-4 py-3 text-sm text-gray-900">{member.name}</div>
                        <div className="px-4 py-3 text-sm text-gray-700">{member.currentGroup || '-'}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 分页器 - 在表格下方，随表格一起滚动 */}
            {totalPages > 0 && (
              <div className="flex justify-end items-center gap-2 mt-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#1890FF] hover:text-[#1890FF] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`w-8 h-8 flex items-center justify-center border rounded text-sm ${
                      currentPage === index + 1 
                        ? 'border-[#1890FF] text-[#1890FF] bg-white' 
                        : 'border-gray-300 hover:border-[#1890FF] hover:text-[#1890FF]'
                    }`}
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#1890FF] hover:text-[#1890FF] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 底部按钮 - 始终显示 */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button
            onClick={handleClose}
            className="px-5 py-2 rounded border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="px-5 py-2 rounded bg-[#1890FF] text-sm text-white hover:bg-[#1890FF]/90 transition-colors"
          >
            确定
          </button>
        </div>
      </div>
    </>
  );

  return createPortal(dialogContent, document.body);
}