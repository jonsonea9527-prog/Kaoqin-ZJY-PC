import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';

interface StaffDetail {
  id: number;
  name: string;
  employeeId: string;
}

interface StatsDetailModalProps {
  staffList: StaffDetail[];
  type: 'rest' | 'unscheduled' | 'scheduled';
  date: number;
  triggerElement: HTMLElement | null;
  onClose: () => void;
}

export function StatsDetailModal({
  staffList,
  type,
  date,
  triggerElement,
  onClose,
}: StatsDetailModalProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);
  const [modalPosition, setModalPosition] = useState<{ top?: number; bottom?: number; left: number }>({
    top: 0,
    left: 0,
  });

  // 计算弹窗位置
  useEffect(() => {
    if (triggerElement && modalRef.current) {
      const triggerRect = triggerElement.getBoundingClientRect();
      const modalWidth = 600;
      const modalHeight = 400; // 预估高度
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;

      let left = triggerRect.left + triggerRect.width / 2 - modalWidth / 2;
      // 确保不超出左边界
      if (left < 10) left = 10;
      // 确保不超出右边界
      if (left + modalWidth > viewportWidth - 10) {
        left = viewportWidth - modalWidth - 10;
      }

      // 判断上方还是下方有更多空间
      const spaceAbove = triggerRect.top;
      const spaceBelow = viewportHeight - triggerRect.bottom;

      if (spaceBelow >= modalHeight || spaceBelow > spaceAbove) {
        // 显示在下方
        setModalPosition({
          top: triggerRect.bottom + 8,
          left,
        });
      } else {
        // 显示在上方
        setModalPosition({
          bottom: viewportHeight - triggerRect.top + 8,
          left,
        });
      }
    }
  }, [triggerElement]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // 过滤人员列表
  const filteredStaffList = staffList.filter((staff) => {
    if (!searchKeyword) return true;
    return (
      staff.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      staff.employeeId.toLowerCase().includes(searchKeyword.toLowerCase())
    );
  });

  const typeText = type === 'rest' ? '休息' : type === 'unscheduled' ? '未排' : '已排';

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 z-[1000]" onClick={onClose} />

      {/* 弹窗内容 */}
      <div
        ref={modalRef}
        className="fixed bg-white shadow-2xl w-[600px] flex flex-col animate-modal-in z-[1001] rounded-lg"
        style={{
          top: modalPosition.top !== undefined ? `${modalPosition.top}px` : 'auto',
          bottom: modalPosition.bottom !== undefined ? `${modalPosition.bottom}px` : 'auto',
          left: `${modalPosition.left}px`,
          height: '400px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 搜索框 */}
        <div className="px-4 pt-4 pb-3 flex justify-end">
          <div className="relative w-64">
            <input
              type="text"
              placeholder="请输入关键字"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
            />
            <button className="absolute right-0 top-0 bottom-0 px-3 hover:bg-gray-50 rounded-r">
              <Search className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* 人员列表表格 */}
        <div className="flex-1 overflow-auto px-4 pb-4">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-sm text-gray-600 border-b border-gray-200 text-center">
                  员工
                </th>
                <th className="px-4 py-3 text-sm text-gray-600 border-b border-gray-200 text-center">
                  工号
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredStaffList.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-gray-500 text-sm">
                    暂无数据
                  </td>
                </tr>
              ) : (
                filteredStaffList.map((staff) => (
                  <tr key={staff.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200 text-center">
                      {staff.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200 text-center">
                      {staff.employeeId}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}