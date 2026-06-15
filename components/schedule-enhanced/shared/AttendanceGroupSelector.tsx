import { Search, XCircle } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";

// 组件Props接口
interface AttendanceGroupSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedGroups: SelectedAttendanceGroup[]) => void;
  title?: string;
  initialSelected?: SelectedAttendanceGroup[]; // 新增：初始选中的数据
  /** 遮罩层级，需高于嵌套父弹窗（如节假日规则设置弹窗 10002） */
  overlayZIndex?: number;
  /** 内容层级 */
  contentZIndex?: number;
}

// 选中的考勤组数据结构
export interface SelectedAttendanceGroup {
  id: string;
  name: string;
}

// 考勤组数据结构
interface AttendanceGroup {
  id: string;
  name: string;
}

export function AttendanceGroupSelector({
  isOpen,
  onClose,
  onConfirm,
  title = "请选择",
  initialSelected = [],
  overlayZIndex = 10100,
  contentZIndex = 10110,
}: AttendanceGroupSelectorProps) {
  // 选中的考勤组 ID 列表（唯一数据源，避免与已选列表双状态不同步或重复添加）
  const [checkedGroups, setCheckedGroups] = useState<string[]>(initialSelected.map(group => group.id));

  // 全选状态
  const [allSelected, setAllSelected] = useState(false);

  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 当弹窗打开时，使用 initialSelected 初始化状态
  useEffect(() => {
    if (isOpen) {
      setCheckedGroups(initialSelected.map(group => group.id));
    }
  }, [isOpen]); // 只依赖 isOpen，避免 initialSelected 引用变化导致无限循环

  // 考勤组数据
  const attendanceGroups: AttendanceGroup[] = [
    { id: "1", name: "办公室打卡考勤组" },
    { id: "2", name: "假期工作组的测试" },
    { id: "3", name: "人事" },
    { id: "4", name: "运营测试" },
    { id: "5", name: "pass考勤组" },
    { id: "6", name: "刘骏霖" },
    { id: "7", name: "789" },
    { id: "8", name: "排班组-本排班一卡" },
    { id: "9", name: "排班组-灯塔未打卡" },
    { id: "10", name: "排班组-灯塔打卡" },
    { id: "11", name: "研发部自由工时组" },
    { id: "12", name: "设计团队弹性工作制" },
    { id: "13", name: "远程办公组" },
  ];

  // 根据搜索文本过滤考勤组
  const filteredGroups = searchText
    ? attendanceGroups.filter(group => group.name.toLowerCase().includes(searchText.toLowerCase()))
    : attendanceGroups;

  // 由 checkedGroups 派生已选列表，保证与左侧勾选一致且不重复
  const selectedGroupsData = useMemo(
    () =>
      checkedGroups
        .map((id) => attendanceGroups.find((g) => g.id === id))
        .filter((g): g is AttendanceGroup => g !== undefined)
        .map((g) => ({ id: g.id, name: g.name })),
    [checkedGroups]
  );

  // 切换单个考勤组的选中状态
  const toggleGroupCheck = (id: string) => {
    setCheckedGroups((prev) =>
      prev.includes(id) ? prev.filter((groupId) => groupId !== id) : [...prev, id]
    );
    if (allSelected) setAllSelected(false);
  };

  // 全选/取消全选（仅作用于当前筛选结果）
  const toggleSelectAll = () => {
    if (allSelected) {
      setCheckedGroups([]);
      setAllSelected(false);
    } else {
      setCheckedGroups(filteredGroups.map((group) => group.id));
      setAllSelected(true);
    }
  };

  // 从已选列中移除考勤组
  const removeCheckedGroup = (id: string) => {
    setCheckedGroups((prev) => prev.filter((groupId) => groupId !== id));
    if (allSelected) setAllSelected(false);
  };

  // 确认选择
  const handleConfirm = () => {
    onConfirm(selectedGroupsData);
    setSearchText('');
    setAllSelected(false);
    onClose();
  };

  // 关闭弹窗并重置状态
  const handleClose = () => {
    setCheckedGroups([]);
    setAllSelected(false);
    setSearchText('');
    onClose();
  };

  if (!isOpen || typeof document === "undefined") return null;

  // 定义事件处理函数
  const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.preventDefault();      // ✅ 阻止默认行为
    e.stopPropagation();     // ✅ 阻止事件冒泡
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleClose();  // 点击遮罩关闭
  };

  const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();     // ✅ 阻止内容区域事件冒泡
  };

  return createPortal(
    <>
      {/* 遮罩层 - 挂载到 body，避免被抽屉/弹窗层叠上下文遮挡 */}
      <div
        className="fixed inset-0"
        style={{ zIndex: overlayZIndex, backgroundColor: 'rgba(0, 0, 0, 0.2)', pointerEvents: 'auto' }}
        onMouseDown={handleOverlayInteraction}    // ✅ 阻止鼠标按下
        onMouseUp={handleOverlayInteraction}      // ✅ 阻止鼠标释放
        onClick={handleOverlayClick}              // ✅ 点击关闭
        onPointerDown={handleOverlayInteraction}  // ✅ 阻止指针按下
        onPointerUp={handleOverlayInteraction}    // ✅ 阻止指针释放
        onTouchStart={handleOverlayInteraction}   // ✅ 阻止触摸开始
        onTouchEnd={handleOverlayInteraction}     // ✅ 阻止触摸结束
      />

      {/* 弹窗 */}
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ zIndex: contentZIndex, pointerEvents: 'auto' }}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        onPointerDown={handleContentInteraction}
        onPointerUp={handleContentInteraction}
        onTouchStart={handleContentInteraction}
        onTouchEnd={handleContentInteraction}
      >
        <div className="bg-white rounded-lg" style={{ width: "700px", height: "530px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
          {/* 弹窗标题 */}
          <div className="px-6 py-4 border-b rounded-t-lg" style={{ borderColor: "#D9D9D9", backgroundColor: "#FFFFFF" }}>
            <h2 className="text-center" style={{ color: "#333333", fontSize: "16px", fontWeight: "bold" }}>{title}</h2>
          </div>

          {/* 弹窗内容 */}
          <div className="flex gap-6 px-8" style={{ height: "calc(100% - 128px)" }}>
            {/* 左侧：选择区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col">
              {/* 选择标题 */}
              <div className="text-sm mb-3" style={{ color: "#666666" }}>选择</div>
              
              {/* 搜索框 */}
              <div className="relative mb-4">
                <input
                  type="text"
                  placeholder="请输入考勤组名称"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full border rounded pl-3 pr-10 py-2 text-sm focus:outline-none focus:border-blue-500"
                  style={{ borderColor: "#D9D9D9", color: "#333333", backgroundColor: "#FFFFFF" }}
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#999999" }} />
              </div>

              {/* 考勤组列表 */}
              <div className="space-y-1 flex-1 overflow-auto">
                {/* 全选选项 */}
                <div
                  className="flex items-center gap-2 px-2 py-2 cursor-pointer transition-colors"
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#F5F5F5"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  onClick={toggleSelectAll}
                >
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => {}}
                    className="w-4 h-4 cursor-pointer"
                    style={{ accentColor: "#1890FF" }}
                  />
                  <span className="text-sm" style={{ color: "#333333" }}>全选</span>
                </div>

                {/* 考勤组列表 */}
                {filteredGroups.map((group) => (
                  <div
                    key={group.id}
                    className="flex items-center gap-2 px-2 py-2 cursor-pointer transition-colors"
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#F5F5F5"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                    onClick={() => toggleGroupCheck(group.id)}
                  >
                    <input
                      type="checkbox"
                      checked={checkedGroups.includes(group.id)}
                      onChange={() => toggleGroupCheck(group.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 cursor-pointer flex-shrink-0"
                      style={{ accentColor: "#1890FF" }}
                    />
                    <span className="text-sm" style={{ color: "#333333" }}>
                      {group.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 中间分隔线 */}
            <div style={{ width: '1px', backgroundColor: '#E8E8E8', margin: '32px 0' }} />

            {/* 右侧：已选区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col">
              <div className="text-sm mb-3" style={{ color: "#666666" }}>已选 ({selectedGroupsData.length})</div>
              
              {/* 已选内容区域 */}
              <div className="flex-1 overflow-auto">
                {selectedGroupsData.length === 0 ? (
                  <div className="text-sm text-center py-12" style={{ color: "#CCCCCC" }}></div>
                ) : (
                  <div className="space-y-2">
                    {selectedGroupsData.map((group) => (
                      <div
                        key={group.id}
                        className="flex items-center gap-2 px-3 py-2 rounded transition-colors"
                        style={{ backgroundColor: "#FAFAFA" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#F0F0F0"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#FAFAFA"}
                      >
                        <span className="text-sm flex-1" style={{ color: "#333333" }}>{group.name}</span>
                        <button
                          onClick={() => removeCheckedGroup(group.id)}
                          className="hover:opacity-70 transition-opacity flex-shrink-0"
                        >
                          <XCircle className="w-4 h-4" style={{ color: "#999999" }} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="px-6 py-4 border-t flex justify-center gap-3" style={{ borderColor: "#D9D9D9" }}>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 rounded-lg text-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#1890FF", color: "#FFFFFF" }}
            >
              确定
            </button>
            <button
              onClick={handleClose}
              className="px-5 py-2 border rounded-lg text-sm hover:bg-gray-50 transition-colors"
              style={{ borderColor: "#D9D9D9", color: "#666666" }}
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}