import { ChevronLeft, ChevronRight, X, User, Info, GripVertical, ChevronDown, Search } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useDrag, useDrop } from 'react-dnd';

interface DailyStatisticsSettingsProps {
  onBack: () => void;
  onCreate?: () => void;
}

interface DraggableColumnProps {
  column: string;
  index: number;
  isFixedColumn: boolean;
  isSelected: boolean;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  onSelect: () => void;
}

const DraggableColumn = ({ column, index, isFixedColumn, isSelected, moveColumn, onSelect }: DraggableColumnProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index },
    canDrag: !isFixedColumn,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'column',
    canDrop: () => !isFixedColumn,
    hover: (item: { index: number }) => {
      if (!ref.current || isFixedColumn) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      moveColumn(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.canDrop(),
    }),
  });

  if (!isFixedColumn) {
    drag(drop(ref));
  }

  return (
    <div
      ref={ref}
      onClick={onSelect}
      className={`
        flex-shrink-0 h-full min-w-[82px] border-r border-gray-200 flex items-center gap-1.5 px-2 transition-all relative select-none
        ${isFixedColumn ? 'cursor-default bg-gray-200' : 'cursor-move'}
        ${isSelected && !isFixedColumn ? 'bg-blue-100' : ''}
        ${!isFixedColumn && !isDragging && !isSelected ? 'bg-gray-100 hover:bg-gray-200' : ''}
        ${isOver && !isFixedColumn ? 'border-l-4 border-l-blue-500' : ''}
      `}
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {!isFixedColumn && (
        <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      )}
      <span className={`text-sm truncate ${isFixedColumn ? 'text-gray-400' : 'text-gray-700'}`}>
        {column}
      </span>
    </div>
  );
};

export function DailyStatisticsSettings({ onBack, onCreate }: DailyStatisticsSettingsProps) {
  const [reportName, setReportName] = useState('每日统计');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  // 弹窗表单数据
  const [modalData, setModalData] = useState({
    reportName: '每日统计',
    owner: '孙先生',
    viewPermissions: {
      departmentManager: true,
      attendanceGroupOwner: true
    },
    description: ''
  });

  // 表头列（使用 state 以支持拖拽排序）
  const [columns, setColumns] = useState([
    '姓名',
    '考勤组',
    '部门',
    '工号',
    '职位',
    '日期',
    '上班1打卡时间',
    '班次',
    '下班1打卡时间',
    '上班2打卡时间',
    '下班2打卡时间',
    '上班3打卡时间',
    '下班3打卡时间',
    '工作时长',
    '迟到时长',
    '早退时长',
  ]);

  // 选中的列
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);

  // 添加列弹窗状态
  const [showAddColumnModal, setShowAddColumnModal] = useState(false);
  const [addColumnData, setAddColumnData] = useState({
    columnName: '',
    columnType: '数据列',
    relatedField: ''
  });
  const [showColumnTypeDropdown, setShowColumnTypeDropdown] = useState(false);
  const [showRelatedFieldDropdown, setShowRelatedFieldDropdown] = useState(false);
  const [relatedFieldSearch, setRelatedFieldSearch] = useState('');

  // 关联字段的数据
  const relatedFieldGroups = [
    {
      name: '基础信息',
      fields: ['上班打卡时间', '上班打卡结果', '下班打卡时间', '下班打卡结果', '上班2打卡时间', '上班2打卡结果', '下班2打卡时间']
    }
  ];

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleSaveSettings = () => {
    setReportName(modalData.reportName);
    setShowSettingsModal(false);
  };

  // 根据权限设置生成显示文本
  const getViewPermissionsText = () => {
    const permissions = [];
    if (modalData.viewPermissions.departmentManager) {
      permissions.push('部门主管');
    }
    if (modalData.viewPermissions.attendanceGroupOwner) {
      permissions.push('考勤组负责人');
    }
    return permissions.length > 0 ? permissions.join('、') : '无';
  };

  const moveColumn = (dragIndex: number, hoverIndex: number) => {
    // 不允许移动6固定字段
    if (dragIndex < 6 || hoverIndex < 6) {
      return;
    }

    const newColumns = [...columns];
    const draggedItem = newColumns[dragIndex];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(hoverIndex, 0, draggedItem);
    setColumns(newColumns);
  };

  useEffect(() => {
    handleScroll();
  }, []);

  // 当打开弹窗时，同步当前数据
  useEffect(() => {
    if (showSettingsModal) {
      setModalData({
        ...modalData,
        reportName: reportName
      });
    }
  }, [showSettingsModal]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center gap-3 flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>新增报表</h1>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 操作栏 - 页面标准一规范：距标题栏20px */}
        <div className="px-6" style={{ marginTop: '20px', marginBottom: '13px' }}>
          {/* 报表名称和设置按钮 */}
          <div className="flex items-center gap-3">
            <div className="text-sm font-medium">{reportName}</div>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="px-2.5 py-0.5 text-xs text-blue-600 hover:text-blue-700 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
            >
              设置
            </button>
          </div>
        </div>

        {/* 主内容区 */}
        <div className="px-6 pb-32">
          {/* 报表信息 */}
          <div className="mb-4 space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-sm text-gray-600">负责人：</span>
              <span className="text-sm text-gray-900">{modalData.owner}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-sm text-gray-600 whitespace-nowrap">查看权限：</span>
              <span className="text-sm text-gray-900">{getViewPermissionsText()}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-sm text-gray-600">描述：</span>
              <span className="text-sm text-gray-500">{modalData.description || '无'}</span>
            </div>
          </div>

          {/* 表格设置标题 */}
          <div className="mb-2">
            <div className="text-sm font-medium">表格设置</div>
          </div>

          {/* 总共数据列 */}
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-gray-500">总共38个数据列</span>
            <span className="text-xs text-gray-400">前6个字段固定，其余字段可拖拽排序</span>
          </div>

          {/* 表格区域 */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
            
            {/* 表头滚动区域 */}
            <div className="overflow-x-auto">
              <div className="relative min-w-[800px] h-[82px] border-b border-gray-200 bg-gray-100">
                {/* 左箭头 */}
                <button
                  onClick={() => scroll('left')}
                  disabled={!canScrollLeft}
                  className="absolute left-0 top-0 z-10 w-[38px] h-[82px] bg-gray-100 flex items-center justify-center hover:bg-gray-200 border-r border-gray-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4 text-blue-600" />
                </button>

                {/* 滚动容器 */}
                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="absolute left-[38px] right-[158px] top-0 h-[82px] flex gap-0 overflow-x-auto items-stretch"
                  style={{ 
                    scrollbarWidth: 'none', 
                    msOverflowStyle: 'none',
                    WebkitOverflowScrolling: 'touch'
                  }}
                >
                  {columns.map((column, index) => (
                    <DraggableColumn
                      key={`${column}-${index}`}
                      column={column}
                      index={index}
                      isFixedColumn={index < 6}
                      isSelected={selectedColumn === column}
                      moveColumn={moveColumn}
                      onSelect={() => setSelectedColumn(column)}
                    />
                  ))}
                </div>

                {/* 添加列按钮 - 固定在右侧 */}
                <button 
                  className="absolute right-[38px] top-0 z-10 w-[120px] h-[82px] px-3 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 border-l border-r border-gray-200 flex items-center justify-center transition-colors whitespace-nowrap"
                  onClick={() => setShowAddColumnModal(true)}
                >
                  + 添加列
                </button>

                {/* 右箭头 - 固定在最右侧 */}
                <button
                  onClick={() => scroll('right')}
                  disabled={!canScrollRight}
                  className="absolute right-0 top-0 z-10 w-[38px] h-[82px] bg-gray-100 flex items-center justify-center hover:bg-gray-200 border-l border-gray-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </button>
              </div>
            </div>

            {/* 字段详情区域 */}
            {selectedColumn && (
              <div className="mt-4 border border-gray-200 rounded-lg bg-white">
                {/* 标题栏 */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900">{selectedColumn}</span>
                    <span className="text-sm text-gray-500">当天用排的{selectedColumn}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="text-sm text-blue-600 hover:underline">编辑</button>
                    <button className="text-sm text-blue-600 hover:underline">删除</button>
                  </div>
                </div>
                
                {/* 内容区域 */}
                <div className="px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span>
                    <span>#{selectedColumn}详情#</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* 底部按钮 */}
          <div className="flex gap-3 pt-6">
            <button
              onClick={onCreate}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
            >
              创建
            </button>
            <button 
              onClick={onBack}
              className="px-6 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm transition-colors"
            >
              取消
            </button>
          </div>

          {/* 设置弹窗 */}
          {showSettingsModal && (
            <div className="fixed right-2 top-[96px] bottom-2 w-[420px] bg-white shadow-2xl z-50 flex flex-col rounded-r-lg">
              {/* 标题栏 */}
              <div className="flex items-center justify-between px-[25px] py-[16px] border-b border-gray-200">
                <h3 className="text-base">设置</h3>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 表单内容 */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {/* 报表名称 */}
                <div className="mb-6">
                  <label className="block text-sm mb-2">
                    <span className="text-red-500">*</span> 报表名称
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={modalData.reportName}
                      onChange={(e) => {
                        if (e.target.value.length <= 30) {
                          setModalData({ ...modalData, reportName: e.target.value });
                        }
                      }}
                      className="w-full px-3 py-2 pr-14 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      {modalData.reportName.length}/30
                    </span>
                  </div>
                </div>

                {/* 负责人 */}
                <div className="mb-6">
                  <label className="block text-sm mb-2 flex items-center gap-1">
                    <span>负责人</span>
                    <div className="relative">
                      <Info 
                        className="w-4 h-4 text-gray-400" 
                        onMouseEnter={() => setShowTooltip(true)}
                        onMouseLeave={() => setShowTooltip(false)}
                      />
                      {showTooltip && (
                        <div className="absolute left-6 top-0 w-56 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg z-50">
                          <div className="leading-relaxed">
                            报表负责人可以删除修改自己创建的报表，可以转让给他的管理员
                          </div>
                          {/* 小三角 */}
                          <div className="absolute left-0 top-2 -ml-2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-r-4 border-r-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </label>
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-300 rounded">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{modalData.owner}</span>
                  </div>
                </div>

                {/* 报表查看权限 */}
                <div className="mb-6">
                  <label className="block text-sm mb-3">
                    报表查看权限
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={modalData.viewPermissions.departmentManager}
                        onChange={(e) => setModalData({
                          ...modalData,
                          viewPermissions: {
                            ...modalData.viewPermissions,
                            departmentManager: e.target.checked
                          }
                        })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">部门主管</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={modalData.viewPermissions.attendanceGroupOwner}
                        onChange={(e) => setModalData({
                          ...modalData,
                          viewPermissions: {
                            ...modalData.viewPermissions,
                            attendanceGroupOwner: e.target.checked
                          }
                        })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">考勤组负责人</span>
                    </label>
                  </div>
                </div>

                {/* 描述 */}
                <div className="mb-6">
                  <label className="block text-sm mb-2">
                    描述
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={modalData.description}
                      onChange={(e) => {
                        if (e.target.value.length <= 50) {
                          setModalData({ ...modalData, description: e.target.value });
                        }
                      }}
                      className="w-full px-3 py-2 pr-14 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      {modalData.description.length}/50
                    </span>
                  </div>
                </div>
              </div>

              {/* 底部按钮 - 居右显示 */}
              <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200">
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                >
                  保存
                </button>
              </div>
            </div>
          )}

          {/* 添加列弹窗 */}
          {showAddColumnModal && (
            <div className="fixed right-2 top-[96px] bottom-2 w-[420px] bg-white shadow-2xl z-50 flex flex-col rounded-r-lg">
              {/* 标题栏 */}
              <div className="flex items-center justify-between px-[25px] py-[16px] border-b border-gray-200">
                <h3 className="text-base">添加列</h3>
                <button
                  onClick={() => setShowAddColumnModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 表单内容 */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {/* 列名称 */}
                <div className="mb-6">
                  <label className="block text-sm mb-2">
                    列名称
                  </label>
                  <div className="relative w-1/2">
                    <input
                      type="text"
                      value={addColumnData.columnName}
                      onChange={(e) => {
                        if (e.target.value.length <= 30) {
                          setAddColumnData({ ...addColumnData, columnName: e.target.value });
                        }
                      }}
                      placeholder="请"
                      className="w-full px-3 py-2 pr-16 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                    />
                    <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
                      addColumnData.columnName.length >= 30 ? 'text-red-500' : 'text-gray-400'
                    }`}>
                      {addColumnData.columnName.length}/30
                    </span>
                  </div>
                </div>

                {/* 列类型 */}
                <div className="mb-6 relative">
                  <label className="block text-sm mb-2">
                    列类型
                  </label>
                  <div className="relative w-[40%]">
                    <button
                      type="button"
                      onClick={() => setShowColumnTypeDropdown(!showColumnTypeDropdown)}
                      className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white flex items-center"
                    >
                      {addColumnData.columnType}
                    </button>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    {showColumnTypeDropdown && (
                      <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-300 rounded shadow-lg z-50">
                        <div className="py-1">
                          {['数据列', '标题列', '日历列'].map((type) => (
                            <div
                              key={type}
                              className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                              onClick={() => {
                                setAddColumnData({ ...addColumnData, columnType: type });
                                setShowColumnTypeDropdown(false);
                              }}
                            >
                              {type}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 关联字段 */}
                <div className="mb-6">
                  <div className="bg-gray-50 p-4 rounded">
                    <div className="flex items-center gap-2 mb-3">
                      <label className="text-sm text-gray-900">
                        关联字段
                      </label>
                      <button className="text-sm text-blue-600 hover:underline flex items-center gap-0.5">
                        新增字段
                      </button>
                    </div>
                    
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowRelatedFieldDropdown(!showRelatedFieldDropdown)}
                        className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white hover:border-gray-400 transition-colors flex items-center"
                      >
                        <span className={addColumnData.relatedField ? "text-gray-900" : "text-gray-400"}>
                          {addColumnData.relatedField || '请选择'}
                        </span>
                      </button>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      {showRelatedFieldDropdown && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 max-h-[280px] overflow-y-auto">
                          {/* 分组和字段列表 - 无搜索框 */}
                          <div className="py-1">
                            {relatedFieldGroups.map(group => (
                              <div key={group.name}>
                                <div className="px-3 py-2 text-xs text-gray-500 bg-gray-50 border-b border-gray-200">
                                  {group.name}
                                </div>
                                {group.fields.map(field => (
                                  <div
                                    key={field}
                                    className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => {
                                      setAddColumnData({ ...addColumnData, relatedField: field });
                                      setShowRelatedFieldDropdown(false);
                                    }}
                                  >
                                    {field}
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* 提示文字 */}
                    <p className="mt-3 text-xs text-gray-500">
                      字段的具体规则修改可前往"报表设置"--"字段管理"
                    </p>
                  </div>
                </div>
              </div>

              {/* 底部按钮 - 居右显示 */}
              <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200">
                <button
                  onClick={() => setShowAddColumnModal(false)}
                  className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setColumns([...columns, addColumnData.columnName]);
                    setShowAddColumnModal(false);
                  }}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                >
                  保存
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}