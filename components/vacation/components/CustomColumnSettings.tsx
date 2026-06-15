import { Search, X, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner@2.0.3";
import { DraggableColumnItem } from "./DraggableColumnItem";

export interface ColumnConfig {
  key: string;
  label: string;
  visible: boolean;
  required?: boolean;
}

interface CustomColumnSettingsProps {
  columns: ColumnConfig[];
  onColumnsChange: (columns: ColumnConfig[]) => void;
  buttonText?: string;
}

export function CustomColumnSettings({
  columns,
  onColumnsChange,
  buttonText = "自定义列"
}: CustomColumnSettingsProps) {
  const [showCustomColumns, setShowCustomColumns] = useState(false);
  const [columnSearch, setColumnSearch] = useState("");
  const [hasColumnChanges, setHasColumnChanges] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [localColumns, setLocalColumns] = useState<ColumnConfig[]>(columns);

  // 同步外部columns变化
  useState(() => {
    setLocalColumns(columns);
  });

  // 切换列显示
  const toggleColumn = (key: string) => {
    setLocalColumns(localColumns.map(col => 
      col.key === key && !col.required ? { ...col, visible: !col.visible } : col
    ));
    setHasColumnChanges(true);
  };

  // 全选/取消全选
  const toggleAllColumns = (checked: boolean) => {
    setLocalColumns(localColumns.map(col => 
      col.required ? col : { ...col, visible: checked }
    ));
    setHasColumnChanges(true);
  };

  // 清除所有选择（除必选项）
  const clearAllColumns = () => {
    setLocalColumns(localColumns.map(col => 
      col.required ? col : { ...col, visible: false }
    ));
    setHasColumnChanges(true);
  };

  // 拖拽移动列
  const moveColumn = (dragIndex: number, hoverIndex: number) => {
    const newColumns = [...localColumns];
    const dragItem = newColumns[dragIndex];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(hoverIndex, 0, dragItem);
    setLocalColumns(newColumns);
    setHasColumnChanges(true);
  };

  // 打开侧边栏
  const handleOpenSettings = () => {
    setLocalColumns(columns); // 重置为外部的columns
    setHasColumnChanges(false);
    setShowCustomColumns(true);
  };

  // 关闭侧边栏
  const handleClose = () => {
    if (hasColumnChanges) {
      setShowConfirmDialog(true);
    } else {
      setShowCustomColumns(false);
      setColumnSearch("");
    }
  };

  // 确认保存
  const handleConfirm = () => {
    onColumnsChange(localColumns);
    setShowCustomColumns(false);
    setHasColumnChanges(false);
    setColumnSearch("");
    toast.success("列设置已保存");
  };

  // 取消并关闭
  const handleCancel = () => {
    setLocalColumns(columns); // 恢复原始值
    setShowCustomColumns(false);
    setHasColumnChanges(false);
    setColumnSearch("");
    setShowConfirmDialog(false);
  };

  // 筛选后的可选列
  const filteredAvailableColumns = localColumns.filter(col => 
    col.label.toLowerCase().includes(columnSearch.toLowerCase())
  );

  return (
    <>
      {/* 自定义列按钮 */}
      <button
        onClick={handleOpenSettings}
        className="border border-[#D9D9D9] hover:bg-gray-50 text-gray-700 px-3 h-8 rounded-[5px] flex items-center gap-2 text-sm transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
          <path d="M186.181818 186.181818h232.727273v232.727273H186.181818zM186.181818 605.090909h232.727273v232.727273H186.181818z" fill="#E1E1E1"></path>
          <path d="M558.545455 186.181818m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272727l0 0q0 23.272727-23.272727 23.272728l-279.272727 0q-23.272727 0-23.272727-23.272728l0 0q0-23.272727 23.272727-23.272727Z" fill="#E1E1E1"></path>
          <path d="M861.090909 186.181818a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
          <path d="M558.545455 372.363636m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272728l0 0q0 23.272727-23.272727 23.272727l-279.272727 0q-23.272727 0-23.272727-23.272727l0 0q0-23.272727 23.272727-23.272728Z" fill="#E1E1E1"></path>
          <path d="M861.090909 372.363636a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
          <path d="M558.545455 605.090909m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272727l0 0q0 23.272727-23.272727 23.272728l-279.272727 0q-23.272727 0-23.272727-23.272728l0 0q0-23.272727 23.272727-23.272727Z" fill="#E1E1E1"></path>
          <path d="M861.090909 605.090909a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 0 1 0-46.545455h279.272727z" fill="#5C6585"></path>
          <path d="M558.545455 791.272727m23.272727 0l279.272727 0q23.272727 0 23.272727 23.272728l0 0q0 23.272727-23.272727 23.272727l-279.272727 0q-23.272727 0-23.272727-23.272727l0 0q0-23.272727 23.272727-23.272728Z" fill="#E1E1E1"></path>
          <path d="M861.090909 791.272727a23.272727 23.272727 0 1 1 0 46.545455h-279.272727a23.272727 23.272727 0 1 1 0-46.545455h279.272727z" fill="#5C6585"></path>
          <path d="M558.545455 139.636364a46.545455 46.545455 0 0 1 46.545454 46.545454v232.727273a46.545455 46.545455 0 0 1-46.545454 46.545454H186.181818a46.545455 46.545455 0 0 1-46.545454-46.545454V186.181818a46.545455 46.545455 0 0 1 46.545454-46.545454h232.727273z m0 46.545454H186.181818v232.727273h232.727273V186.181818zM418.909091 558.545455a46.545455 46.545455 0 0 1 46.545454 46.545454v232.727273a46.545455 46.545455 0 0 1-46.545454 46.545454H186.181818a46.545455 46.545455 0 0 1-46.545454-46.545454v-232.727273a46.545455 46.545455 0 0 1 46.545454-46.545454h232.727273z m0 46.545454H186.181818v232.727273h232.727273v-232.727273z" fill="#5C6585"></path>
        </svg>
        {buttonText}
      </button>

      {/* 自定义列侧边栏 - 侧边栏标准二规范 (top: 113px) */}
      {showCustomColumns && (
        <>
          {/* 透明遮罩层 - 点击关闭 */}
          <div
            className="fixed inset-0 z-[150] bg-transparent"
            style={{ top: '113px', pointerEvents: 'auto' }}
            onClick={handleClose}
          />
          
          {/* 侧边栏主体 */}
          <div 
            className="fixed right-0 w-[600px] bg-white z-[151] flex flex-col shadow-2xl"
            style={{ top: '113px', height: 'calc(100vh - 113px)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 标题栏 - 侧边栏标准二规范 */}
            <div 
              className="flex items-center justify-between border-b border-[#E5E5E5] bg-white flex-shrink-0" 
              style={{ padding: '16px 20px' }}
            >
              <h2 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>自定义列</h2>
              <button
                onClick={handleClose}
                className="hover:bg-gray-100 rounded-md transition-colors p-1"
              >
                <X style={{ width: '16px', height: '22px' }} className="text-[#999999]" />
              </button>
            </div>

            {/* 主体内容 - 左右分栏布局 */}
            <div className="flex-1 grid grid-cols-2 overflow-hidden">
              {/* 左侧：可选字段 */}
              <div className="flex flex-col border-r border-[#E5E5E5] overflow-hidden">
                {/* 顶部操作栏 */}
                <div className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {/* 搜索框 */}
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                      <input
                        type="text"
                        placeholder="搜索"
                        value={columnSearch}
                        onChange={(e) => setColumnSearch(e.target.value)}
                        className="w-full h-8 border border-[#D9D9D9] rounded pl-10 pr-3 text-[14px] text-[#333333] focus:outline-none focus:border-[#1890FF] transition-colors"
                      />
                    </div>
                    {/* 全选按钮 */}
                    <button
                      onClick={() => {
                        const allSelected = localColumns.filter(c => !c.required).every(c => c.visible);
                        toggleAllColumns(!allSelected);
                      }}
                      className="whitespace-nowrap text-[14px] text-[#1890FF] h-8 px-2 hover:opacity-80 transition-opacity"
                    >
                      全选
                    </button>
                  </div>
                </div>

                {/* 字段列表 */}
                <div className="flex-1 overflow-y-auto px-5 py-2">
                  <div className="space-y-1">
                    {filteredAvailableColumns.map((col) => (
                      <label
                        key={col.key}
                        className={`flex items-center gap-3 h-8 px-3 rounded transition-colors ${
                          col.required ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-[#F5F5F5]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={col.visible}
                          onChange={() => toggleColumn(col.key)}
                          disabled={col.required}
                          className="w-4 h-4"
                          style={{ 
                            accentColor: '#1890FF',
                            cursor: col.required ? 'not-allowed' : 'pointer'
                          }}
                        />
                        <span 
                          className="flex-1 text-[14px]"
                          style={{ color: col.required ? '#999999' : '#333333' }}
                        >
                          {col.label}
                        </span>
                        {col.required && (
                          <Lock className="w-3 h-3 text-[#999999]" />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 右侧：已选字段 */}
              <div className="flex flex-col overflow-hidden">
                {/* 顶部操作栏 */}
                <div className="px-5 py-4">
                  <div className="flex items-center justify-between h-8">
                    <span className="text-[14px] text-[#333333]">
                      已选 ({localColumns.filter(c => c.visible).length})
                    </span>
                    <button
                      onClick={clearAllColumns}
                      className="text-[14px] text-[#1890FF] px-2 hover:opacity-80 transition-opacity"
                    >
                      清除
                    </button>
                  </div>
                </div>

                {/* 已选字段列表 */}
                <div className="flex-1 overflow-y-auto px-5 py-2">
                  <div className="space-y-1">
                    {localColumns.filter(c => c.visible).map((col) => {
                      const actualIndex = localColumns.findIndex(c => c.key === col.key);
                      return (
                        <DraggableColumnItem
                          key={col.key}
                          column={col}
                          index={actualIndex}
                          moveColumn={moveColumn}
                          onRemove={() => toggleColumn(col.key)}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 底部按钮区 - 侧边栏标准二规范 */}
            <div className="flex items-center justify-end border-t border-[#E5E5E5] bg-white" style={{ padding: '16px 20px', gap: '8px' }}>
              <button
                onClick={handleClose}
                className="border border-[#D9D9D9] rounded text-[14px] text-[#333333] hover:bg-gray-50 transition-colors"
                style={{ width: '64px', height: '30px' }}
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                className="rounded text-[14px] text-white bg-[#1890FF] hover:bg-[#40A9FF] transition-colors"
                style={{ width: '64px', height: '30px' }}
              >
                确定
              </button>
            </div>
          </div>

          {/* 确认关闭对话框 */}
          {showConfirmDialog && (
            <div className="fixed inset-0 bg-[rgba(0,0,0,0.14)] flex items-center justify-center z-[200]">
              <div className="bg-white rounded-lg shadow-xl" style={{ width: '416px', height: '142px' }}>
                {/* 对话框内容 - 纵向布局 */}
                <div className="h-full px-6 py-6 flex flex-col justify-between">
                  {/* 上方：警告图标 + 文本 */}
                  <div className="flex items-start gap-3 flex-1">
                    {/* 黄色圆形警告图标 */}
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="8" fill="#FCD34D" />
                      <text x="10" y="14.5" fontSize="12" fontWeight="bold" fill="white" textAnchor="middle" fontFamily="serif">i</text>
                    </svg>
                    
                    {/* 提示文本 */}
                    <p className="text-sm text-gray-900">
                      你修改的设置尚未保存，确定要离开吗？
                    </p>
                  </div>
                  
                  {/* 下方：按钮组 */}
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => setShowConfirmDialog(false)}
                      className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 bg-white"
                    >
                      取消
                    </button>
                    <button 
                      onClick={handleCancel}
                      className="px-3 py-1 text-white rounded text-sm hover:opacity-90"
                      style={{ backgroundColor: '#1890FF' }}
                    >
                      确定
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
