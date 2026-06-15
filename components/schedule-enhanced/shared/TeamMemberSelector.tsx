import { Search, XCircle } from "lucide-react";
import { useState, useEffect } from "react";

// 组件Props接口
interface TeamMemberSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedMembers: SelectedMember[]) => void;
  attendanceGroupId: string;
  initialSelected?: SelectedMember[];
  availableMembers: SelectedMember[];
}

// 选中成员的数据结构
export interface SelectedMember {
  id: string;
  name: string;
}

export function TeamMemberSelector({
  isOpen,
  onClose,
  onConfirm,
  attendanceGroupId,
  initialSelected = [],
  availableMembers = []
}: TeamMemberSelectorProps) {
  // 选中的成员ID列表
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  
  // 存储完整的选中成员信息
  const [selectedItemsData, setSelectedItemsData] = useState<SelectedMember[]>([]);
  
  // 全选状态
  const [allSelected, setAllSelected] = useState(false);
  
  // 搜索文本
  const [searchText, setSearchText] = useState("");

  // 初始化已选成员
  useEffect(() => {
    if (isOpen) {
      setCheckedItems(initialSelected.map(m => m.id));
      setSelectedItemsData([...initialSelected]);
    }
  }, [isOpen, initialSelected]);

  // 过滤后的成员列表
  const filteredMembers = availableMembers.filter(member =>
    member.name.toLowerCase().includes(searchText.toLowerCase())
  );

  // 更新全选状态
  useEffect(() => {
    if (filteredMembers.length > 0) {
      const allFilteredSelected = filteredMembers.every(m => checkedItems.includes(m.id));
      setAllSelected(allFilteredSelected);
    } else {
      setAllSelected(false);
    }
  }, [checkedItems, filteredMembers]);

  // 切换成员选中状态
  const toggleItemCheck = (id: string) => {
    const member = availableMembers.find(m => m.id === id);
    if (!member) return;

    setCheckedItems(prev => {
      if (prev.includes(id)) {
        // 取消选中
        setSelectedItemsData(prevData => prevData.filter(i => i.id !== id));
        return prev.filter(item => item !== id);
      } else {
        // 选中
        setSelectedItemsData(prevData => [...prevData, { id: member.id, name: member.name }]);
        return [...prev, id];
      }
    });
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (allSelected) {
      // 取消全选：只移除当前过滤列表中的成员
      const currentFilteredIds = filteredMembers.map(m => m.id);
      setCheckedItems(prev => prev.filter(id => !currentFilteredIds.includes(id)));
      setSelectedItemsData(prevData => prevData.filter(item => !currentFilteredIds.includes(item.id)));
      setAllSelected(false);
    } else {
      // 全选当前过滤列表的成员
      const currentFilteredIds = filteredMembers.map(m => m.id);
      const newMembers = filteredMembers.map(m => ({ id: m.id, name: m.name }));
      
      setCheckedItems(prev => {
        const merged = [...prev];
        currentFilteredIds.forEach(id => {
          if (!merged.includes(id)) {
            merged.push(id);
          }
        });
        return merged;
      });
      
      setSelectedItemsData(prevData => {
        const merged = [...prevData];
        newMembers.forEach(newMember => {
          if (!merged.find(item => item.id === newMember.id)) {
            merged.push(newMember);
          }
        });
        return merged;
      });
      
      setAllSelected(true);
    }
  };

  // 从已选列表中移除成员
  const removeCheckedItem = (id: string) => {
    setCheckedItems(checkedItems.filter(item => item !== id));
    setSelectedItemsData(selectedItemsData.filter(item => item.id !== id));
  };

  // 确认选择
  const handleConfirm = () => {
    onConfirm(selectedItemsData);
    handleClose();
  };

  // 关闭弹窗并重置状态
  const handleClose = () => {
    setCheckedItems([]);
    setSelectedItemsData([]);
    setAllSelected(false);
    setSearchText("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-[10010]"
        style={{ backgroundColor: "rgba(140, 140, 140, 0.3)" }}
        onClick={handleClose}
      />

      {/* 弹窗 */}
      <div className="fixed left-1/2 -translate-x-1/2 z-[10020]" style={{ top: "150px" }} onClick={(e) => e.stopPropagation()}>
        <div className="bg-white rounded-lg" style={{ width: "800px", height: "600px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}>
          {/* 弹窗标题 */}
          <div className="px-6 py-4 border-b rounded-t-lg" style={{ borderColor: "#D9D9D9", backgroundColor: "#ECEFF4" }}>
            <h2 className="text-center" style={{ color: "#333333", fontSize: "16px", fontWeight: "bold" }}>请选择</h2>
          </div>

          {/* 弹窗内容 */}
          <div className="flex gap-6 px-8" style={{ height: "calc(100% - 128px)" }}>
            {/* 左侧：选择区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col">
              {/* 选择标题 */}
              <div className="text-sm mb-3" style={{ color: "#666666" }}>选择：</div>
              
              {/* 卡片：搜索框及成员列表 */}
              <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
                {/* 搜索框 */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#999999" }} />
                  <input
                    type="text"
                    placeholder="搜索"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full border rounded pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    style={{ borderColor: "#D9D9D9", color: "#333333", backgroundColor: "#FFFFFF" }}
                  />
                </div>

                {/* 成员列表 */}
                <div className="space-y-1 flex-1 overflow-auto custom-scrollbar">
                  {/* 全选选项 - 仅在有可选人员时显示 */}
                  {filteredMembers.length > 0 && (
                    <div
                      className="flex items-center gap-2 px-2 rounded cursor-pointer transition-colors"
                      style={{ height: "32px" }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                      onClick={toggleSelectAll}
                    >
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "#1890FF" }}
                      />
                      <span className="text-sm" style={{ color: "#333333" }}>全选</span>
                    </div>
                  )}

                  {/* 成员列表 */}
                  {filteredMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-2 px-2 rounded cursor-pointer transition-colors"
                      style={{ height: "32px" }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                      onClick={() => toggleItemCheck(member.id)}
                    >
                      <input
                        type="checkbox"
                        checked={checkedItems.includes(member.id)}
                        onChange={() => toggleItemCheck(member.id)}
                        className="w-4 h-4 cursor-pointer flex-shrink-0"
                        style={{ accentColor: "#1890FF" }}
                      />
                      {/* 人员头像 */}
                      <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                        <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                      </svg>
                      <span className="text-sm" style={{ color: "#333333" }}>
                        {member.name}
                      </span>
                    </div>
                  ))}
                  
                  {filteredMembers.length === 0 && (
                    <div className="text-sm text-center py-12" style={{ color: "#999999" }}>
                      {searchText ? "未找到匹配成员" : "暂无成员"}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 右侧：已选区域 */}
            <div className="flex-1 py-8 overflow-auto flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="text-sm mb-3" style={{ color: "#666666" }}>已选：</div>
              
              {/* 卡片：已选内容区域 */}
              <div className="flex-1 p-4 rounded-lg flex flex-col overflow-hidden" style={{ backgroundColor: "#F4F6F8", border: "1px solid #D9D9D9" }}>
                {selectedItemsData.length === 0 ? (
                  <div className="text-sm text-center py-12" style={{ color: "#999999" }}>未选择任何成员</div>
                ) : (
                  <div className="space-y-2 flex-1 overflow-auto">
                    {selectedItemsData.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 px-3 rounded transition-colors"
                        style={{ height: "36px", backgroundColor: "#F4F6F8" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E7EAEF"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#F4F6F8"}
                      >
                        {/* 人员头像 */}
                        <svg className="rounded-full flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                          <path d="M512 0a512 512 0 1 0 512 512A512 512 0 0 0 512 0zM213.333 832A298.667 298.667 0 0 1 512 533.333a170.667 170.667 0 1 1 170.667-170.666A170.667 170.667 0 0 1 512 533.333 298.667 298.667 0 0 1 810.667 832z" fill="#8A8A8A" />
                        </svg>
                        <span className="text-sm flex-1" style={{ color: "#333333" }}>{item.name}</span>
                        <button
                          onClick={() => removeCheckedItem(item.id)}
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
    </>
  );
}
