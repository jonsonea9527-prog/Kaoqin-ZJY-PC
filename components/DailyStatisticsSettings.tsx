import { ChevronLeft, ChevronRight, X, User, Info, GripVertical, ChevronDown, Search, AlertCircle, Plus } from 'lucide-react';
import { useState, useRef, useEffect, useMemo } from 'react';
import { toast } from 'sonner@2.0.3';
import { useDrag, useDrop } from 'react-dnd';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { InfoTooltip } from './ui/info-tooltip';
import { StandardDrawer } from './shared/StandardDrawer';
import { CustomFormulaDialog } from './CustomFormulaDialog';
import { createPortal } from 'react-dom';

interface DailyStatisticsSettingsProps {
  onBack: () => void;
  onCreate?: (reportName: string, columns: ColumnData[]) => void;
  isEditMode?: boolean;
  initialReportName?: string;
  fieldManagementData?: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  initialColumns?: ColumnData[];
  fixedColumnCount?: number; // 固定列数量（日报表为6，其他报表为5）
}

// 列数据类型 - 支持标题列嵌套
export type ColumnData = string | {
  type: 'title';
  name: string;
  children: string[];
} | {
  type: 'calendar';
  name: string;
};

// 计算文本宽度（基于字符数）- 提取为公共函数
const getTextWidth = (text: string) => {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    // 中文字符宽度约为14px，英文/数字约为7px
    width += text.charCodeAt(i) > 127 ? 14 : 7;
  }
  // 加上padding和图标的空间
  return Math.max(width + 40, 90); // 最小宽度90px
};

interface DraggableColumnProps {
  column: ColumnData;
  index: number;
  isFixedColumn: boolean;
  isSelected: boolean;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  onSelect: () => void;
  onDropToTitle?: (dragIndex: number, titleIndex: number) => void;
}

const DraggableColumn = ({ column, index, isFixedColumn, isSelected, moveColumn, onSelect, onDropToTitle }: DraggableColumnProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const columnName = typeof column === 'string' ? column : column.name;
  const isTitleColumn = typeof column === 'object' && column.type === 'title';

  // 计算标题列的宽度（子列宽度之和）
  const columnWidth = isTitleColumn && column.children.length > 0
    ? column.children.reduce((sum, child) => sum + getTextWidth(child), 0)
    : index === 0 ? 90 : getTextWidth(columnName); // 姓名列固定90px

  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index, columnName },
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
        flex-shrink-0 h-full border-r border-gray-200 flex items-center gap-1.5 px-2 transition-all relative select-none
        ${isFixedColumn ? 'cursor-default bg-[#FAFAFA]' : isTitleColumn ? 'cursor-move bg-white' : 'cursor-move'}
        ${isSelected && !isFixedColumn ? 'bg-[#E6F7FF]' : ''}
        ${!isFixedColumn && !isDragging && !isSelected && !isTitleColumn ? 'bg-[#FAFAFA] hover:bg-gray-200' : ''}
        ${isOver && !isFixedColumn ? 'border-l-4 border-l-blue-500' : ''}
      `}
      style={{
        opacity: isDragging ? 0.5 : 1,
        minWidth: `${columnWidth}px`,
        width: `${columnWidth}px`
      }}
    >
      {!isFixedColumn && (
        <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      )}
      <span className={`text-xs truncate ${isFixedColumn ? 'text-gray-400' : 'text-gray-700'}`}>
        {columnName}
      </span>
    </div>
  );
};

// 数据列组件（可拖拽到标题列下）
interface DataColumnProps {
  columnName: string;
  parentIndex: number;
  childIndex: number;
  isSelected: boolean;
  onSelect: () => void;
  moveDataColumn: (parentIndex: number, fromIndex: number, toIndex: number) => void;
  onRemoveFromTitle: (parentIndex: number, childIndex: number) => void;
}

const DataColumn = ({ columnName, parentIndex, childIndex, isSelected, onSelect, moveDataColumn, onRemoveFromTitle }: DataColumnProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'dataColumn',
    item: { parentIndex, childIndex, columnName },
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult<{ droppedToMain?: boolean }>();
      // 如果拖拽到主列表区域，从标题列移除
      if (dropResult?.droppedToMain) {
        onRemoveFromTitle(item.parentIndex, item.childIndex);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'dataColumn',
    hover: (item: { parentIndex: number; childIndex: number }) => {
      if (!ref.current) {
        return;
      }
      const dragParentIndex = item.parentIndex;
      const dragChildIndex = item.childIndex;

      if (dragParentIndex === parentIndex && dragChildIndex === childIndex) {
        return;
      }

      // 只允许同一父列内移动
      if (dragParentIndex === parentIndex) {
        moveDataColumn(parentIndex, dragChildIndex, childIndex);
        item.childIndex = childIndex;
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  drag(drop(ref));

  return (
    <div
      ref={ref}
      onClick={onSelect}
      className={`
        flex-shrink-0 h-full min-w-[90px] border-r border-gray-200 flex items-center gap-1.5 px-2 transition-all relative select-none cursor-move
        ${isSelected ? 'bg-[#E6F7FF]' : 'bg-[#FAFAFA] hover:bg-gray-200'}
        ${isOver ? 'border-l-4 border-l-blue-500' : ''}
      `}
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      <span className="text-sm truncate text-gray-700">
        {columnName}
      </span>
    </div>
  );
};

// 标题列的拖放区域
interface TitleDropZoneProps {
  titleIndex: number;
  children: string[];
  onDropColumn: (dragIndex: number, titleIndex: number) => void;
  selectedColumn: string | null;
  onSelectColumn: (column: string) => void;
  moveDataColumn: (parentIndex: number, fromIndex: number, toIndex: number) => void;
  onRemoveFromTitle: (parentIndex: number, childIndex: number) => void;
}

const TitleDropZone = ({ titleIndex, children, onDropColumn, selectedColumn, onSelectColumn, moveDataColumn, onRemoveFromTitle }: TitleDropZoneProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isOver }, drop] = useDrop({
    accept: ['column', 'dataColumn'],
    canDrop: (item: { index?: number; parentIndex?: number; childIndex?: number; columnName: string }) => {
      // 只接受从主列拖来的普通列（不接受从其他标题列拖来的数据列）
      if (item.index !== undefined) {
        return true;
      }
      return false;
    },
    drop: (item: { index?: number; parentIndex?: number; childIndex?: number; columnName: string }) => {
      // 从主列拖拽到标题列
      if (item.index !== undefined) {
        onDropColumn(item.index, titleIndex);
        return { dropped: true };
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.canDrop(),
    }),
  });

  drop(ref);

  return (
    <div
      ref={ref}
      className={`flex gap-0 h-[40px] ${isOver ? 'bg-blue-50' : ''}`}
    >
      {children.length === 0 ? (
        // 显示两个占位格子
        <>
          <div className="flex-shrink-0 h-full min-w-[164px] flex items-center justify-center px-2 bg-[#FFEAD8] border-r border-gray-200">
            <span className="text-[11px] text-gray-500">请拖拽数据列至这里</span>
          </div>
          <div className="flex-shrink-0 h-full min-w-[164px] flex items-center justify-center px-2 bg-[#FFEAD8]">
            <span className="text-[11px] text-gray-500">请拖拽数据列至这里</span>
          </div>
        </>
      ) : (
        children.map((child, childIndex) => (
          <DataColumn
            key={`${titleIndex}-${childIndex}-${child}`}
            columnName={child}
            parentIndex={titleIndex}
            childIndex={childIndex}
            isSelected={selectedColumn === child}
            onSelect={() => onSelectColumn(child)}
            moveDataColumn={moveDataColumn}
            onRemoveFromTitle={onRemoveFromTitle}
          />
        ))
      )}
    </div>
  );
};

// 可拖拽的标题列组件
interface DraggableTitleColumnProps {
  column: { type: 'title'; name: string; children: string[] };
  index: number;
  isFixedColumn: boolean;
  isSelected: boolean;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  onSelect: () => void;
  columnWidth: number;
  selectedColumn: string | null;
  onSelectColumn: (column: string) => void;
  handleDropToTitle: (dragIndex: number, titleIndex: number) => void;
  handleMoveDataColumn: (parentIndex: number, fromIndex: number, toIndex: number) => void;
  handleRemoveFromTitle: (parentIndex: number, childIndex: number) => void;
}

const DraggableTitleColumn = ({ 
  column, 
  index, 
  isFixedColumn, 
  isSelected, 
  moveColumn, 
  onSelect, 
  columnWidth,
  selectedColumn,
  onSelectColumn,
  handleDropToTitle,
  handleMoveDataColumn,
  handleRemoveFromTitle
}: DraggableTitleColumnProps) => {
  const titleRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index, columnName: column.name },
    canDrag: !isFixedColumn,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'column',
    canDrop: () => !isFixedColumn,
    hover: (item: { index: number }) => {
      if (!titleRef.current || isFixedColumn) {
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

  // 只将拖拽和 drop 应用到标题部分，不影响下方的 TitleDropZone
  if (!isFixedColumn) {
    drag(titleRef);
    drop(titleRef);
  }

  return (
    <div 
      className={`flex-shrink-0 h-full border-r border-gray-200 ${isOver && !isFixedColumn ? 'border-l-4 border-l-blue-500' : ''}`}
      style={{ 
        width: `${columnWidth}px`,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {/* 上半部分：标题 - 只有这部分可拖拽和接收 drop */}
      <div 
        ref={titleRef}
        onClick={onSelect}
        className={`
          h-[40px] border-b border-gray-200 flex items-center justify-center px-2 ${isFixedColumn ? 'cursor-default bg-gray-200' : 'cursor-move bg-[#FAFAFA]'}
          ${isSelected ? 'bg-blue-100' : ''}
        `}
      >
        {!isFixedColumn && <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mr-1" />}
        <span className="text-xs text-gray-700">{column.name}</span>
      </div>
      
      {/* 下半部分：子数据列 - 独立的 drop 区域 */}
      <TitleDropZone
        titleIndex={index}
        children={column.children}
        onDropColumn={handleDropToTitle}
        selectedColumn={selectedColumn}
        onSelectColumn={onSelectColumn}
        moveDataColumn={handleMoveDataColumn}
        onRemoveFromTitle={handleRemoveFromTitle}
      />
    </div>
  );
};

// 日历列组件
interface CalendarColumnProps {
  column: { type: 'calendar'; name: string };
  index: number;
  isFixedColumn: boolean;
  isSelected: boolean;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  onSelect: () => void;
}

const CalendarColumn = ({
  column,
  index,
  isFixedColumn,
  isSelected,
  moveColumn,
  onSelect
}: CalendarColumnProps) => {
  const titleRef = useRef<HTMLDivElement>(null);
  
  // 折叠状态
  const [isCollapsed, setIsCollapsed] = useState(false);

  // 31个日期格子的数据
  const calendarDays = [
    '1', '2', '3', '4', '5', '六', '日',
    '8', '9', '10', '11', '12', '六', '日',
    '15', '16', '17', '18', '19', '六', '日',
    '22', '23', '24', '25', '26', '六', '日',
    '29', '30', '31'
  ];

  // 每个格子固定宽度90px
  const cellWidth = 90;
  // 根据折叠状态计算总宽度：折叠时显示2个格子(180px)，展开时显示31个格子(2790px)
  const columnWidth = isCollapsed ? 180 : 2790;
  // 根据折叠状态决定显示的格子
  const visibleDays = isCollapsed ? calendarDays.slice(0, 2) : calendarDays;

  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index, columnName: column.name },
    canDrag: !isFixedColumn,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'column',
    canDrop: () => !isFixedColumn,
    hover: (item: { index: number }) => {
      if (!titleRef.current || isFixedColumn) {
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

  // 只将拖拽和 drop 应用到标题部分
  if (!isFixedColumn) {
    drag(titleRef);
    drop(titleRef);
  }

  return (
    <div
      className={`flex-shrink-0 h-full border-r border-gray-200 overflow-hidden ${isOver && !isFixedColumn ? 'border-l-4 border-l-blue-500' : ''}`}
      style={{
        width: `${columnWidth}px`,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {/* 上半部分：标题 */}
      <div
        ref={titleRef}
        onClick={onSelect}
        className={`
          h-[40px] border-b border-gray-200 flex items-center justify-center px-2 relative ${isFixedColumn ? 'cursor-default bg-gray-200' : 'cursor-move bg-[#FAFAFA]'}
          ${isSelected ? 'bg-blue-100' : ''}
        `}
      >
        {/* 拖动图标和文本组合 - 居中显示 */}
        <div className="flex items-center gap-1.5">
          {!isFixedColumn && <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />}
          <span className="text-xs text-gray-700">{column.name}</span>
        </div>
        
        {/* 折叠/展开图标 - 绝对定位在右侧 */}
        <button
          onClick={(e) => {
            e.stopPropagation(); // 阻止事件冒泡到父元素
            setIsCollapsed(!isCollapsed);
          }}
          className="absolute right-2 flex-shrink-0 w-4 h-4 flex items-center justify-center hover:opacity-70 transition-opacity"
        >
          <svg
            viewBox="0 0 1024 1024"
            className={`w-3 h-3 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
            style={{ fill: '#999999' }}
          >
            <path d="M672.962526 124.226641 314.710902 485.752773c-0.511642 0.511642-0.716299 1.22794-1.22794 1.841911-0.102328 0.102328-0.306985 0.204657-0.409313 0.306985-12.688718 12.893375-12.688718 33.563705 0.204657 46.354752l361.526132 358.251624c12.893375 12.688718 33.563705 12.688718 46.252423-0.204657 6.344359-6.344359 9.516538-14.735285 9.516538-23.023883 0-8.390926-3.274508-16.884181-9.721195-23.22854L382.349955 510.516239l337.069651-340.241831c6.344359-6.344359 9.516538-14.735285 9.516538-23.023883 0-8.493255-3.274508-16.884181-9.721195-23.22854C706.423903 111.230938 685.753572 111.333267 672.962526 124.226641z" />
          </svg>
        </button>
      </div>

      {/* 下半部分：日期格子 */}
      <div className="flex gap-0 h-[40px] overflow-hidden">
        {calendarDays.slice(0, isCollapsed ? 2 : 31).map((day, dayIndex) => (
          <div
            key={`day-${dayIndex}`}
            className="flex-shrink-0 h-full border-r border-gray-200 flex items-center justify-center bg-[#FAFAFA]"
            style={{ width: `${cellWidth}px` }}
          >
            <span className="text-xs text-gray-700">{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export function DailyStatisticsSettings({ onBack, onCreate, isEditMode = false, initialReportName = '每日统计', fieldManagementData = [], initialColumns, fixedColumnCount = 6 }: DailyStatisticsSettingsProps) {
  const [reportName, setReportName] = useState(initialReportName);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollThumbLeft, setScrollThumbLeft] = useState(0);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const isDraggingThumb = useRef(false);
  
  // 弹窗表单数据
  const [modalData, setModalData] = useState({
    reportName: initialReportName,
    owner: '孙先生',
    viewPermissions: {
      departmentManager: true,
      attendanceGroupOwner: true
    },
    description: ''
  });

  // 表头列（使用 state 以支持拖拽排序）
  const [columns, setColumns] = useState<ColumnData[]>(initialColumns || [
    '姓名',
    '考勤组',
    '部门',
    '工号',
    '职位',
    '日期',
    '出勤班次',
    '出勤天数',
    '班次1',
    '休息天数',
    '工作时长(小时)',
    '迟到次数',
    '迟到时长(分钟)',
    '严重迟到次数',
    '严重迟到时长',
    '早退次数',
    '早退时长(分钟)',
    '上班缺卡次数',
    '下班缺卡次数',
    '旷工天数',
    '出差时长',
    '外出时长(小时)',
    '请假',
    '加班时长-按加班规则计算',
  ]);

  // 选中的列 - 默认选中"出勤班次"
  const [selectedColumn, setSelectedColumn] = useState<string | null>('出勤班次');

  // 添加列弹窗状态
  const [showAddColumnModal, setShowAddColumnModal] = useState(false);
  const [addColumnData, setAddColumnData] = useState({
    columnName: '',
    columnType: '数据列',
    relatedField: '',
    isCategoryField: '是',
    aggregationMethod: '求和'
  });
  const [showColumnTypeDropdown, setShowColumnTypeDropdown] = useState(false);
  const [showRelatedFieldDropdown, setShowRelatedFieldDropdown] = useState(false);
  const [relatedFieldSearch, setRelatedFieldSearch] = useState('');
  const [showAggregationMethodDropdown, setShowAggregationMethodDropdown] = useState(false);

  // 编辑列弹窗状态
  const [showEditColumnModal, setShowEditColumnModal] = useState(false);
  const [editColumnData, setEditColumnData] = useState({
    originalName: '',
    columnName: '',
    columnType: '数据列',
    relatedField: '',
    isCategoryField: '是',
    aggregationMethod: '求和'
  });
  const [showEditColumnTypeDropdown, setShowEditColumnTypeDropdown] = useState(false);
  const [showEditRelatedFieldDropdown, setShowEditRelatedFieldDropdown] = useState(false);
  const [showEditAggregationMethodDropdown, setShowEditAggregationMethodDropdown] = useState(false);

  // 删除确认弹窗状态
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // 选择负责人弹窗状态
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<Array<{id: string; name: string; avatar: string; avatarColor?: string}>>([ 
    { id: '1', name: '孙先生', avatar: '孙', avatarColor: '#FFB800' }
  ]);

  // 已离职人员选择状态
  const [selectedResignedPersons, setSelectedResignedPersons] = useState<any[]>([
    { id: '1', name: '张三', department: '技术部', avatar: '' }
  ]);
  const [showResignedPersonSelector, setShowResignedPersonSelector] = useState(false);

  // 新增字段侧边栏状态
  const [showAddFieldDrawer, setShowAddFieldDrawer] = useState(false);
  const [addFieldData, setAddFieldData] = useState({
    fieldName: '',
    fieldOwner: '赵佳宇',
    fieldDescription: '',
    fieldGroup: ''
  });
  const [showFieldOwnerSelector, setShowFieldOwnerSelector] = useState(false);
  const [selectedFieldOwner, setSelectedFieldOwner] = useState<Array<{id: string; name: string; avatar: string; avatarColor?: string}>>([ 
    { id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }
  ]);
  const [showFieldGroupDropdown, setShowFieldGroupDropdown] = useState(false);
  const [showGroupSettingModal, setShowGroupSettingModal] = useState(false);
  const [showCustomFormulaDialog, setShowCustomFormulaDialog] = useState(false);
  const [customFormula, setCustomFormula] = useState('');

  // 设置侧边栏关闭确认弹窗状态
  const [showSettingsCloseConfirm, setShowSettingsCloseConfirm] = useState(false);
  const settingsInitialDataRef = useRef<string>('');
  const [fieldGroups, setFieldGroups] = useState([
    { id: 1, name: '基础信息', deletable: false },
    { id: 2, name: '出勤统计', deletable: false },
    { id: 3, name: '异常统计', deletable: false },
    { id: 4, name: '请假统计', deletable: false },
    { id: 5, name: '加班统计', deletable: false }
  ]);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // 本地添加的字段
  const [addedFields, setAddedFields] = useState<Array<{ name: string; category: string }>>([]);

  // 关联字段的数据 - 从字段管理页面获取 + 本地添加的
  const relatedFieldGroups = useMemo(() => {
    // 使用新的标准分类作为基础数据
    const groups: Array<{ name: string; fields: string[] }> = [
      {
        name: '基础信息',
        fields: ['上班1打卡时间', '上班1打卡结果', '下班1打卡时间', '下班1打卡结果', '上班2打卡时间', '上班2打卡结果']
      },
      {
        name: '出勤统计',
        fields: ['节假日（转调休）', '应出勤天数', '补卡次数', '出勤班次', '出勤天数', '休息天数', '工作时长']
      },
      {
        name: '异常统计',
        fields: ['迟到次数', '迟到时长', '严重迟到次数', '严重迟到时长', '旷工迟到天数', '早退次数', '早退时长']
      },
      {
        name: '请假统计',
        fields: ['请假']
      },
      {
        name: '加班统计',
        fields: ['加班总时长', '工作日（转加班费）', '休息日（转加班费）', '节假日（转加班费）']
      }
    ];

    // 深拷贝以避免修改引用
    const resultGroups = JSON.parse(JSON.stringify(groups));

    // 合并本地添加的字段
    addedFields.forEach(field => {
      const groupName = field.category || '未分组';
      const existingGroup = resultGroups.find((g: any) => g.name === groupName);
      if (existingGroup) {
        if (!existingGroup.fields.includes(field.name)) {
          existingGroup.fields.push(field.name);
        }
      } else {
        resultGroups.push({
          name: groupName,
          fields: [field.name]
        });
      }
    });

    return resultGroups;
  }, [addedFields]);

  const handleScroll = () => {
    if (scrollContainerRef.current && scrollTrackRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
      
      // 更新滑块位置
      if (!isDraggingThumb.current) {
        const trackWidth = scrollTrackRef.current.clientWidth;
        const scrollPercentage = scrollLeft / (scrollWidth - clientWidth);
        const thumbWidth = (clientWidth / scrollWidth) * trackWidth;
        const maxThumbLeft = trackWidth - thumbWidth;
        setScrollThumbLeft(scrollPercentage * maxThumbLeft);
      }
    }
  };

  // 处理滑块拖动
  const handleThumbMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingThumb.current = true;
    
    const startX = e.clientX;
    const startThumbLeft = scrollThumbLeft;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!scrollContainerRef.current || !scrollTrackRef.current) return;
      
      const deltaX = moveEvent.clientX - startX;
      const trackWidth = scrollTrackRef.current.clientWidth;
      const { scrollWidth, clientWidth } = scrollContainerRef.current;
      const thumbWidth = (clientWidth / scrollWidth) * trackWidth;
      const maxThumbLeft = trackWidth - thumbWidth;
      
      const newThumbLeft = Math.max(0, Math.min(maxThumbLeft, startThumbLeft + deltaX));
      setScrollThumbLeft(newThumbLeft);
      
      // 更新表格滚动位置
      const scrollPercentage = newThumbLeft / maxThumbLeft;
      scrollContainerRef.current.scrollLeft = scrollPercentage * (scrollWidth - clientWidth);
    };
    
    const handleMouseUp = () => {
      isDraggingThumb.current = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // 计算滑块宽度
  const getThumbWidth = () => {
    if (!scrollContainerRef.current || !scrollTrackRef.current) return 100;
    const { scrollWidth, clientWidth } = scrollContainerRef.current;
    const trackWidth = scrollTrackRef.current.clientWidth;
    return Math.max(40, (clientWidth / scrollWidth) * trackWidth); // 最小宽度40px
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

  // 设置侧边栏dirty检查
  function isSettingsDirty(): boolean {
    return JSON.stringify(modalData) !== settingsInitialDataRef.current;
  }

  // 设置侧边栏尝试关闭（带dirty检查）
  function handleSettingsTryClose() {
    if (isSettingsDirty()) {
      setShowSettingsCloseConfirm(true);
    } else {
      setShowSettingsModal(false);
    }
  }

  // 设置侧边栏确认关闭
  function handleSettingsConfirmClose() {
    setShowSettingsCloseConfirm(false);
    setShowSettingsModal(false);
  }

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

  // 渲染已离职人员标签
  const renderResignedPersonTags = () => {
    const totalCount = selectedResignedPersons.length;
    
    // 大于4个人员时的显示逻辑
    if (totalCount > 4) {
      const displayPersons = selectedResignedPersons.slice(0, 4);
      const remainingCount = totalCount - 4;
      
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
          {displayPersons.map(person => (
            <div 
              key={person.id}
              className="flex items-center rounded"
              style={{ 
                backgroundColor: '#EEEFF0', 
                padding: '2px 8px',
                fontSize: '14px',
                height: '24px',
                lineHeight: '24px',
                gap: '4px',
                flexShrink: 1,
                minWidth: 0
              }}
            >
              <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
              </svg>
              <span 
                style={{ 
                  color: '#333333',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
              >
                {person.name}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: '24px',
              padding: '0 8px',
              backgroundColor: '#EEEFF0',
              borderRadius: '2px',
              fontSize: '14px',
              color: '#333333',
              flexShrink: 0
            }}
          >
            +{remainingCount}个人员
          </div>
        </div>
      );
    }
    
    // ≤4个人员时的显示逻辑
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
        {selectedResignedPersons.map(person => (
          <div 
            key={person.id}
            className="flex items-center rounded"
            style={{ 
              backgroundColor: '#EEEFF0', 
              padding: '2px 8px',
              fontSize: '14px',
              height: '24px',
              lineHeight: '24px',
              gap: '4px',
              flexShrink: 1,
              minWidth: 0
            }}
          >
            <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
              <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
            </svg>
            <span 
              style={{ 
                color: '#333333',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {person.name}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const moveColumn = (dragIndex: number, hoverIndex: number) => {
    // 不允许移动前5个固定字段
    if (dragIndex < 5 || hoverIndex < 5) {
      return;
    }

    const newColumns = [...columns];
    const draggedItem = newColumns[dragIndex];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(hoverIndex, 0, draggedItem);
    setColumns(newColumns);
  };

  // 处理将数据列拖拽到标题列下
  const handleDropToTitle = (dragIndex: number, titleIndex: number) => {
    const newColumns = [...columns];
    const draggedColumn = newColumns[dragIndex];
    const titleColumn = newColumns[titleIndex];

    // 只能将普通列拖到标题列下
    if (typeof draggedColumn === 'string' && typeof titleColumn === 'object' && titleColumn.type === 'title') {
      // 从原位置移除
      newColumns.splice(dragIndex, 1);
      
      // 添加到标题列的 children
      const updatedTitleColumn = {
        ...titleColumn,
        children: [...titleColumn.children, draggedColumn]
      };
      
      // 更新标题列（注意索引可能变化）
      const newTitleIndex = dragIndex < titleIndex ? titleIndex - 1 : titleIndex;
      newColumns[newTitleIndex] = updatedTitleColumn;
      
      setColumns(newColumns);
    }
  };

  // 移动标题列下的数据列
  const handleMoveDataColumn = (parentIndex: number, fromIndex: number, toIndex: number) => {
    const newColumns = [...columns];
    const parentColumn = newColumns[parentIndex];

    if (typeof parentColumn === 'object' && parentColumn.type === 'title') {
      const newChildren = [...parentColumn.children];
      const movedItem = newChildren[fromIndex];
      newChildren.splice(fromIndex, 1);
      newChildren.splice(toIndex, 0, movedItem);

      newColumns[parentIndex] = {
        ...parentColumn,
        children: newChildren
      };

      setColumns(newColumns);
    }
  };

  // 从标题列移除数据列
  const handleRemoveFromTitle = (parentIndex: number, childIndex: number) => {
    const newColumns = [...columns];
    const parentColumn = newColumns[parentIndex];

    if (typeof parentColumn === 'object' && parentColumn.type === 'title') {
      const removedChild = parentColumn.children[childIndex];
      const newChildren = [...parentColumn.children];
      newChildren.splice(childIndex, 1);

      // 更新父列
      newColumns[parentIndex] = {
        ...parentColumn,
        children: newChildren
      };

      // 将移除的列添加到主列表末尾
      newColumns.push(removedChild);

      setColumns(newColumns);
    }
  };

  // 主列表区域的 Drop Zone 组件
  const MainListDropZone = ({ children }: { children: React.ReactNode }) => {
    const [{ isOver }, drop] = useDrop({
      accept: 'dataColumn',
      drop: () => ({ droppedToMain: true }),
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    });

    return (
      <div ref={drop} className={`relative h-full flex gap-0 ${isOver ? 'bg-blue-50/30' : ''}`}>
        {children}
      </div>
    );
  };

  // 分组管理函数
  const handleAddGroupComplete = () => {
    if (newGroupName.trim()) {
      setFieldGroups([...fieldGroups, { 
        id: Date.now(), 
        name: newGroupName.trim(), 
        deletable: true 
      }]);
      setNewGroupName('');
    }
    setShowAddInput(false);
  };

  useEffect(() => {
    handleScroll();
  }, []);

  // 当打开弹窗时，同步当前数据并记录初始快照
  useEffect(() => {
    if (showSettingsModal) {
      const newData = {
        ...modalData,
        reportName: reportName
      };
      setModalData(newData);
      settingsInitialDataRef.current = JSON.stringify(newData);
    }
  }, [showSettingsModal]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="flex items-center gap-2">
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>{isEditMode ? '编辑报表' : '新增报表'}</h1>
        </button>
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-auto">
        {/* 操作栏 - 页面标准一规范：距标题栏20px */}
        <div className="px-6" style={{ marginTop: '20px', marginBottom: '13px' }}>
          {/* 报表名称和设置按钮 */}
          <div className="flex items-center gap-3">
            <div className="text-sm font-medium">{reportName || '每日统计'}</div>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="px-2.5 py-0.5 text-xs text-blue-600 hover:text-blue-700 transition-colors"
            >
              设置
            </button>
          </div>
        </div>

        {/* 主内容区 */}
        <div className="px-6 pb-32">

      {/* 报表信息 */}
      <div className="space-y-2" style={{ marginBottom: '20px' }}>
        <div className="flex items-start gap-2">
          <span style={{ fontSize: '14px', color: '#171A1D99' }}>负责人：</span>
          <span style={{ fontSize: '14px', color: '#171A1D99' }}>{modalData.owner}</span>
        </div>
        <div className="flex items-start gap-2">
          <span style={{ fontSize: '14px', color: '#171A1D99', whiteSpace: 'nowrap' }}>查看权限：</span>
          <span style={{ fontSize: '14px', color: '#171A1D99' }}>{getViewPermissionsText()}</span>
        </div>
        <div className="flex items-start gap-2">
          <span style={{ fontSize: '14px', color: '#171A1D99' }}>描述：</span>
          <span style={{ fontSize: '14px', color: '#171A1D99' }}>{modalData.description || '无'}</span>
        </div>
      </div>

      {/* 表格设置标题 */}
      <div className="mb-2">
        <div className="text-sm font-medium">表格设置</div>
      </div>

      {/* 总共数据列 */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-gray-500">总共23个数据列</span>
      </div>

      {/* 表格区域 */}
      <div className="bg-[rgba(255,255,255,0)] rounded-lg p-0 mb-6 mt-[30px]">
        
        {/* 表头区域 - 统一的滚动容器 */}
        <div className="overflow-x-auto">
          <div className="relative min-w-[800px] h-[80px] bg-gray-100 border border-gray-200">
            {/* 左箭头 */}
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="absolute left-0 top-0 z-10 w-[40px] h-[80px] bg-gray-100 flex items-center justify-center hover:bg-gray-200 border-r border-gray-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 text-blue-600" />
            </button>

            {/* 固定的姓名列 */}
            <div className="absolute left-[40px] top-0 z-20 w-[90px] h-[80px] bg-[rgb(250,250,250)] border-r border-gray-200 flex items-center justify-center text-[14px]">
              <span className="text-xs text-gray-400">姓名</span>
            </div>

            {/* 滚动容器 - 单行80px */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="absolute left-[130px] right-[160px] top-0 h-[80px] overflow-x-auto"
              style={{ 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {/* 内容容器 - 包裹 Drop Zone (从第二列开始，跳过姓名列) */}
              <MainListDropZone>
                {columns.slice(1).map((column, index) => {
                  const actualIndex = index + 1; // 实际索引（跳过姓名列）
                  const columnName = typeof column === 'string' ? column : column.name;
                  const isTitleColumn = typeof column === 'object' && column.type === 'title';
                  const isFixedColumn = actualIndex < fixedColumnCount; // 固定列（日报表6列，其他报表5列）
                  
                  // 计算标题列的宽度（子列宽度之和，没子列时显示两个占位符328px）
                  let columnWidth;
                  if (isTitleColumn) {
                    if (column.children.length > 0) {
                      columnWidth = column.children.reduce((sum, child) => sum + getTextWidth(child), 0);
                    } else {
                      // 默认两个占位格子的宽度
                      columnWidth = 328;
                    }
                  } else {
                    columnWidth = getTextWidth(columnName);
                  }

                  if (isTitleColumn) {
                    // 标题列：分成上下两行
                    return (
                      <DraggableTitleColumn
                        key={`title-${actualIndex}`}
                        column={column as { type: 'title'; name: string; children: string[] }}
                        index={actualIndex}
                        isFixedColumn={isFixedColumn}
                        isSelected={selectedColumn === columnName}
                        moveColumn={moveColumn}
                        onSelect={() => setSelectedColumn(columnName)}
                        columnWidth={columnWidth}
                        selectedColumn={selectedColumn}
                        onSelectColumn={setSelectedColumn}
                        handleDropToTitle={handleDropToTitle}
                        handleMoveDataColumn={handleMoveDataColumn}
                        handleRemoveFromTitle={handleRemoveFromTitle}
                      />
                    );
                  } else if (typeof column === 'object' && column.type === 'calendar') {
                    // 日历列：分成上下两行
                    return (
                      <CalendarColumn
                        key={`calendar-${actualIndex}`}
                        column={column as { type: 'calendar'; name: string }}
                        index={actualIndex}
                        isFixedColumn={isFixedColumn}
                        isSelected={selectedColumn === columnName}
                        moveColumn={moveColumn}
                        onSelect={() => setSelectedColumn(columnName)}
                      />
                    );
                  } else {
                    // 普通列：整个格子80px高，文本居中
                    return (
                      <DraggableColumn
                        key={`column-${actualIndex}`}
                        column={column}
                        index={actualIndex}
                        isFixedColumn={isFixedColumn}
                        isSelected={selectedColumn === columnName}
                        moveColumn={moveColumn}
                        onSelect={() => setSelectedColumn(columnName)}
                        onDropToTitle={handleDropToTitle}
                      />
                    );
                  }
                })}
              </MainListDropZone>
            </div>

            {/* 添加列按钮 - 固定右侧 */}
            <button 
              className="absolute right-[40px] top-0 z-10 w-[120px] h-[80px] px-3 text-xs text-blue-600 bg-[rgb(250,250,250)] hover:bg-blue-100 border-l border-r border-gray-200 flex items-center justify-center transition-colors whitespace-nowrap text-[12px]"
              onClick={() => setShowAddColumnModal(true)}
            >
              + 添加列
            </button>

            {/* 右箭头 - 固定在最右侧 */}
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="absolute right-0 top-0 z-10 w-[40px] h-[80px] bg-gray-100 flex items-center justify-center hover:bg-gray-200 border-l border-gray-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4 text-blue-600" />
            </button>
          </div>

          {/* 滑动条 */}
          <div className="relative h-3 bg-transparent mt-0">
            <div 
              ref={scrollTrackRef}
              className="absolute top-0 h-3 bg-[#F1F1F1] rounded"
              style={{
                left: '130px',
                right: 'calc(40px + 120px)', // 右箭头40px + 添加列按钮120px
              }}
            >
              <div 
                className="absolute h-full bg-[#C1C1C1] rounded cursor-pointer hover:bg-[#B0B0B0] transition-colors"
                style={{ 
                  width: `${getThumbWidth()}px`,
                  left: `${scrollThumbLeft}px`,
                }}
                onMouseDown={handleThumbMouseDown}
              ></div>
            </div>
          </div>
        </div>

        {/* 列详情区域 */}
        {selectedColumn && (
          <div className="mt-4 border border-gray-200 rounded-none bg-white">
            {/* 标题栏 */}
            <div className="flex items-center justify-between h-[60px] px-[24px] py-[18px] border-b border-gray-200 bg-[#F6F6F6]">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-black">{selectedColumn}</span>
                <span className="text-[14px] text-gray-500">当天使用排班的{selectedColumn}</span>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    // 找到当前选中的列数据
                    const currentColumn = columns.find(col => {
                      if (typeof col === 'string') {
                        return col === selectedColumn;
                      } else if (col && typeof col === 'object') {
                        return col.name === selectedColumn;
                      }
                      return false;
                    });

                    // 根据列数据预填充编辑表单
                    let columnType = '数据列';
                    if (currentColumn && typeof currentColumn === 'object') {
                      if (currentColumn.type === 'title') {
                        columnType = '标题列';
                      } else if (currentColumn.type === 'calendar') {
                        columnType = '日历列';
                      }
                    }

                    // 打开编辑弹窗并预填充数据
                    setEditColumnData({
                      originalName: selectedColumn,
                      columnName: selectedColumn,
                      columnType: columnType,
                      relatedField: '',
                      isCategoryField: '是',
                      aggregationMethod: '取一个'
                    });
                    setShowEditColumnModal(true);
                  }}
                  className="text-[14px] text-blue-600 hover:underline"
                >
                  编辑
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-[14px] text-blue-600 hover:underline"
                >
                  删除
                </button>
              </div>
            </div>
            
            {/* 内容区域 */}
            <div className="p-[24px] min-h-[84px]">
              {selectedColumn === '出勤天数' ? (
                <div className="space-y-0">
                  {/* 通用规则 */}
                  <div>
                    <h3 className="text-base font-bold text-black mb-3">通用规则</h3>
                    <div className="text-[14px] text-gray-700 space-y-2">
                      <p>员工缺卡时：不扣减出勤</p>
                      <p>带薪假：哺乳假、手机端测试请假、调休假、年假、产假、测试、假期过期提醒、城市配额、测试育儿假、调休测试假期、测试假期、预支年假、555、444444、55333</p>
                      <p>非带薪假：游戏假、事假、假期过期提醒 123、司庆</p>
                      <p>员工请非带薪假时，是否扣减出勤：不扣减出勤</p>
                      <p>员工出差时：按打卡结果计算出勤</p>
                      <p>员工外出时：按打卡结果计算出勤</p>
                    </div>
                  </div>

                  {/* 分隔线 */}
                  <div className="my-4 border-t border-gray-200"></div>

                  {/* 休息日规则 */}
                  <div>
                    <h3 className="text-base font-bold text-black mb-3">休息日规则</h3>
                    <div className="text-[14px] text-gray-700 space-y-2">
                      <p>休息日或未排班时，是否计算出勤情况：不统计出勤数据</p>
                      <p>休息日或未排班时，满足加班条件：不计为出勤</p>
                    </div>
                  </div>

                  {/* 分隔线 */}
                  <div className="my-4 border-t border-gray-200"></div>

                  {/* 特殊日期规则 */}
                  <div>
                    <h3 className="text-base font-bold text-black mb-3">特殊日期规则</h3>
                    <div className="text-[14px] text-gray-700 space-y-2">
                      <p>入职日：需正常打卡</p>
                      <p>离职日：需正常打卡</p>
                      <p>法定节假日：无需打卡，直接计为出勤</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[14px] text-gray-700">
                  <span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span>
                  <span>#{selectedColumn}详情#</span>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* 底部按钮 */}
      <div className="flex gap-3 pt-6">
        <button
          onClick={() => {
            onCreate?.(modalData.reportName, columns);
          }}
          className="text-white rounded transition-colors"
          style={{ backgroundColor: '#0089FF', fontSize: '14px', width: '60px', height: '32px' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#007ACC'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
        >
          创建
        </button>
        <button 
          onClick={onBack}
          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded transition-colors"
          style={{ fontSize: '14px', width: '60px', height: '32px' }}
        >
          取消
        </button>
      </div>
      </div>

      {/* 设置弹窗 */}
      <Sheet open={showSettingsModal} onOpenChange={(open) => {
        if (!open) {
          handleSettingsTryClose();
        } else {
          setShowSettingsModal(true);
        }
      }}>
        <SheetContent 
          className="p-0 flex flex-col gap-0 bg-[#F5F7FA]"
          style={{ 
            width: '600px', 
            maxWidth: '600px',
            top: '65px',
            height: 'calc(100vh - 65px)',
            insetY: 'auto'
          }}
          overlayClassName="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed z-50 bg-black/50"
          overlayStyle={{ top: '65px', inset: 'auto 0 0 0' }}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (showSettingsCloseConfirm || showResignedPersonSelector) {
              e.preventDefault();
              return;
            }
            if (isSettingsDirty()) {
              e.preventDefault();
              setShowSettingsCloseConfirm(true);
            }
          }}
          onEscapeKeyDown={(e) => {
            if (showSettingsCloseConfirm || showResignedPersonSelector) {
              e.preventDefault();
              return;
            }
            if (isSettingsDirty()) {
              e.preventDefault();
              setShowSettingsCloseConfirm(true);
            }
          }}
        >
          <SheetHeader className="px-5 py-4 bg-white border-b border-gray-200 flex flex-row items-center justify-between space-y-0 shrink-0">
            <SheetTitle className="text-base font-medium text-gray-900">设置</SheetTitle>
            <SheetDescription className="hidden">报表设置侧边栏</SheetDescription>
          </SheetHeader>

          {/* 表单内容 */}
          <div className="flex-1 overflow-y-auto p-[20px] bg-[rgb(255,255,255)]">
              {/* 报表名称 */}
              <div className="mb-[25px]">
                <label className="block text-sm mb-2">
                  <span className="text-red-500">*</span> 报表名称
                </label>
                <div className="relative" style={{ width: '244px' }}>
                  <input
                    type="text"
                    value={modalData.reportName}
                    onChange={(e) => {
                      if (e.target.value.length <= 30) {
                        setModalData({ ...modalData, reportName: e.target.value });
                      }
                    }}
                    className="w-full h-[32px] px-[11px] py-[4px] pr-14 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <span className="absolute right-[11px] top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    {modalData.reportName.length}/30
                  </span>
                </div>
              </div>

              {/* 负责人 */}
              <div className="mb-[25px]">
                <label className="block text-sm mb-2 flex items-center gap-1">
                  <span>负责人</span>
                  <InfoTooltip content="报表负责人可以删除修改自己创建的报表，可以转让给其他的管理员" />
                </label>
                <div 
                  className="flex items-center gap-2"
                  style={{ width: '560px', height: '32px', padding: '2px', backgroundColor: '#FFFFFF', border: '1px solid #D8DADB', borderRadius: '2px', cursor: 'pointer' }}
                  onClick={() => setShowResignedPersonSelector(true)}
                >
                  {selectedResignedPersons.length > 0 ? (
                    renderResignedPersonTags()
                  ) : (
                    <span className="text-gray-400">请选择</span>
                  )}
                </div>
              </div>

              {/* 报表查看权限 */}
              <div className="mb-[25px]">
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
                      className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500"
                      style={{ accentColor: '#1890FF' }}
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
                      className="w-4 h-4 border-gray-300 rounded focus:ring-blue-500"
                      style={{ accentColor: '#1890FF' }}
                    />
                    <span className="ml-2 text-sm text-gray-700">考勤组负责人</span>
                  </label>
                </div>
              </div>

              {/* 描述 */}
              <div className="mb-[25px]">
                <label className="block text-sm mb-2">
                  描述
                </label>
                <div className="relative" style={{ width: '244px' }}>
                  <input
                    type="text"
                    value={modalData.description}
                    onChange={(e) => {
                      if (e.target.value.length <= 50) {
                        setModalData({ ...modalData, description: e.target.value });
                      }
                    }}
                    placeholder="请输入"
                    className="w-full h-[32px] px-[11px] py-[4px] pr-14 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-[14px] placeholder:text-gray-400"
                  />
                  <span className="absolute right-[11px] top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    {modalData.description.length}/50
                  </span>
                </div>
              </div>
            </div>

          {/* 底部按钮区域 */}
          <div className="p-3 border-t border-gray-200 flex justify-end gap-3 bg-white shrink-0">
            <button
              onClick={handleSettingsTryClose}
              className="px-5 h-8 text-sm bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded transition-colors"
            >
              取 消
            </button>
            <button
              onClick={handleSaveSettings}
              className="px-5 h-8 text-sm bg-[#1890FF] hover:bg-[#1890FF]/90 text-white rounded transition-colors"
            >
              保 存
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* 设置侧边栏关闭确认弹窗 - createPortal渲染到body */}
      {showSettingsCloseConfirm && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            top: '65px',
            zIndex: 10002,
            pointerEvents: 'auto'
          }}
          onClick={() => setShowSettingsCloseConfirm(false)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            className="bg-white shadow-xl"
            style={{ width: '416px', height: '142px', borderRadius: '10px', pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 内容 */}
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-2" style={{ fontSize: '16px', color: '#262626', lineHeight: '1.5' }}>
                <svg
                  className="flex-shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 1024 1024"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M475.428571 877.714286C256 877.714286 73.142857 694.857143 73.142857 475.428571S256 73.142857 475.428571 73.142857 877.714286 256 877.714286 475.428571 694.857143 877.714286 475.428571 877.714286m0-877.714286C212.114286 0 0 212.114286 0 475.428571S212.114286 950.857143 475.428571 950.857143 950.857143 738.742857 950.857143 475.428571 738.742857 0 475.428571 0m0 219.428571c-21.942857 0-36.571429 14.628571-36.571428 36.571429v292.571429c0 21.942857 14.628571 36.571429 36.571428 36.571428s36.571429-14.628571 36.571429-36.571428v-292.571429c0-21.942857-14.628571-36.571429-36.571429-36.571429m0 438.857143c-21.942857 0-36.571429 14.628571-36.571428 36.571429s14.628571 36.571429 36.571428 36.571428 36.571429-14.628571 36.571429-36.571428-14.628571-36.571429-36.571429-36.571429" fill="#FAAD14" />
                </svg>
                <span className="flex-1" style={{ wordBreak: 'break-all', whiteSpace: 'normal' }}>你修改的设置尚未保存，确定要离开吗？</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div
              className="flex items-center justify-end gap-2 border-t"
              style={{
                padding: '12px 16px',
                borderTopColor: '#F0F0F0'
              }}
            >
              <button
                onClick={() => setShowSettingsCloseConfirm(false)}
                className="hover:bg-[#FAFAFA] transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#262626',
                  backgroundColor: 'transparent',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                onClick={handleSettingsConfirmClose}
                className="transition-colors"
                style={{
                  height: '32px',
                  padding: '0 15px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#FFFFFF',
                  backgroundColor: '#1890FF',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#40A9FF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1890FF'}
              >
                确定
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 添加列弹窗 */}
      <StandardDrawer
        open={showAddColumnModal}
        onOpenChange={setShowAddColumnModal}
        title="添加列"
        width="600px"
        showFooter={true}
        confirmText="保 存"
        cancelText="取 消"
        onConfirm={() => {
          // 根据列类型创建不同的数据结构
          if (addColumnData.columnType === '标题列') {
            // 创建标题列，自动添加空的 children 数组
            const newTitleColumn: ColumnData = {
              type: 'title',
              name: addColumnData.columnName,
              children: []
            };
            setColumns([...columns, newTitleColumn]);
          } else if (addColumnData.columnType === '日历列') {
            // 创建日历列
            const newCalendarColumn: ColumnData = {
              type: 'calendar',
              name: addColumnData.columnName
            };
            setColumns([...columns, newCalendarColumn]);
          } else {
            // 创建普通数据列
            setColumns([...columns, addColumnData.columnName]);
          }
          
          // 重置表单并关闭弹窗
          setAddColumnData({
            columnName: '',
            columnType: '数据列',
            relatedField: '',
            isCategoryField: '是',
            aggregationMethod: '取一个'
          });
          setShowAddColumnModal(false);
        }}
        onCancel={() => {
          setShowAddColumnModal(false);
        }}
      >
        {/* 列名称 */}
        <div className="mb-6">
          <label className="block text-sm mb-2">
            列名称
          </label>
                <div className="relative w-[244px]">
                  <input
                    type="text"
                    value={addColumnData.columnName}
                    onChange={(e) => {
                      if (e.target.value.length <= 30) {
                        setAddColumnData({ ...addColumnData, columnName: e.target.value });
                      }
                    }}
                    placeholder="请输入"
                    className="w-full h-8 px-3 py-2 pr-16 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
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
                <div className="relative w-[120px]">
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
              {addColumnData.columnType !== '标题列' && (
                <div className="mb-6">
                  <div className="bg-[rgb(245,245,246)] p-4 rounded">
                    <div className="flex items-center gap-2 mb-3">
                      <label className="text-sm text-gray-900">
                        关联字段
                      </label>
                      <button 
                        className="text-sm text-blue-600 hover:underline flex items-center gap-0.5"
                        onClick={() => setShowAddFieldDrawer(true)}
                      >
                        新增字段
                      </button>
                    </div>
                    
                    <div className="relative w-[534px]">
                      <button
                        type="button"
                        onClick={() => setShowRelatedFieldDropdown(!showRelatedFieldDropdown)}
                        className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white hover:border-gray-400 transition-colors flex items-center"
                      >
                        <span className={addColumnData.relatedField ? "text-gray-900" : "text-gray-400"}>
                          {addColumnData.relatedField || ''}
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
                    
                    {/* 分类字段 */}
                    <div className="mt-3">
                      <label className="text-sm text-gray-900 mb-2 block">
                        分类字段
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={addColumnData.isCategoryField === '是'}
                            onChange={() => setAddColumnData({ ...addColumnData, isCategoryField: '是' })}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">是</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={addColumnData.isCategoryField === '否'}
                            onChange={() => setAddColumnData({ ...addColumnData, isCategoryField: '否' })}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">否</span>
                        </label>
                      </div>
                    </div>

                    {/* 汇总方式 - 仅当分类字段为"否"时显示 */}
                    {addColumnData.isCategoryField === '否' && (
                      <div className="mt-3">
                        <label className="text-sm text-gray-900 mb-2 block">
                          汇总方式
                        </label>
                        <div className="relative w-[534px]">
                          <button
                            type="button"
                            onClick={() => setShowAggregationMethodDropdown(!showAggregationMethodDropdown)}
                            className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white hover:border-gray-400 transition-colors flex items-center"
                          >
                            <span className="text-gray-900">
                              {addColumnData.aggregationMethod}
                            </span>
                          </button>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          {showAggregationMethodDropdown && (
                            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-50">
                              <div className="py-1">
                                {['求和', '取一个'].map(method => (
                                  <div
                                    key={method}
                                    className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => {
                                      setAddColumnData({ ...addColumnData, aggregationMethod: method });
                                      setShowAggregationMethodDropdown(false);
                                    }}
                                  >
                                    {method}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
      </StandardDrawer>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && selectedColumn && (
        <>
          {/* 遮罩层 - #8C8C8C 30%透明度 */}
          <div 
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)' }}
            onClick={() => setShowDeleteConfirm(false)}
            onMouseDown={(e) => e.stopPropagation()}
          />
          
          {/* 确认弹窗 - 距离顶部150px */}
          <div 
            className="fixed left-1/2 -translate-x-1/2 w-[420px] bg-white rounded-lg shadow-xl z-50"
            style={{ top: '150px' }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* 内容区 - 带图标 */}
            <div className="px-6 py-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#FF9800] flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-900">
                  确认要移除该列吗？
                </p>
              </div>
            </div>
            
            {/* 按钮 */}
            <div className="px-6 pb-6 flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded text-sm transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  // 从columns中删除选中的列
                  const newColumns = columns.filter(col => {
                    const colName = typeof col === 'string' ? col : col.name;
                    return colName !== selectedColumn;
                  });
                  setColumns(newColumns);
                  setSelectedColumn(null);
                  setShowDeleteConfirm(false);
                }}
                className="px-4 py-1.5 bg-[#1890FF] hover:bg-[#0189FF] text-white rounded text-sm transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* 编辑列弹窗 */}
      <StandardDrawer
        open={showEditColumnModal}
        onOpenChange={setShowEditColumnModal}
        title="编辑列"
        width="600px"
        showFooter={true}
        confirmText="保 存"
        cancelText="取 消"
        onConfirm={() => {
          // 更新列名称
          const newColumns = columns.map(col => {
            const colName = typeof col === 'string' ? col : col.name;
            if (colName === editColumnData.originalName) {
              // 根据类型返回不同的数据结构
              if (editColumnData.columnType === '标题列' && typeof col === 'object' && col.type === 'title') {
                return { ...col, name: editColumnData.columnName };
              } else if (editColumnData.columnType === '日历列' && typeof col === 'object' && col.type === 'calendar') {
                return { ...col, name: editColumnData.columnName };
              } else {
                return editColumnData.columnName;
              }
            }
            return col;
          });
          setColumns(newColumns);
          setSelectedColumn(editColumnData.columnName);
          setShowEditColumnModal(false);
        }}
        onCancel={() => {
          setShowEditColumnModal(false);
        }}
      >
        {/* 表单内容 */}
        <div>
              {/* 列名称 */}
              <div className="mb-6">
                <label className="block text-sm mb-2">
                  列名称
                </label>
                <div className="relative w-[244px]">
                  <input
                    type="text"
                    value={editColumnData.columnName}
                    onChange={(e) => {
                      if (e.target.value.length <= 30) {
                        setEditColumnData({ ...editColumnData, columnName: e.target.value });
                      }
                    }}
                    placeholder="请输入"
                    className="w-full h-8 px-3 py-2 pr-16 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
                    editColumnData.columnName.length >= 30 ? 'text-red-500' : 'text-gray-400'
                  }`}>
                    {editColumnData.columnName.length}/30
                  </span>
                </div>
              </div>

              {/* 列类型 */}
              <div className="mb-6 relative">
                <label className="block text-sm mb-2">
                  列类型
                </label>
                <div className="relative w-[120px]">
                  <button
                    type="button"
                    onClick={() => setShowEditColumnTypeDropdown(!showEditColumnTypeDropdown)}
                    className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white flex items-center"
                  >
                    {editColumnData.columnType}
                  </button>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  {showEditColumnTypeDropdown && (
                    <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-300 rounded shadow-lg z-50">
                      <div className="py-1">
                        {['数据列', '标题列', '日历列'].map((type) => (
                          <div
                            key={type}
                            className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                              setEditColumnData({ ...editColumnData, columnType: type });
                              setShowEditColumnTypeDropdown(false);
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
              {editColumnData.columnType !== '标题列' && (
                <div className="mb-6">
                  <div className="bg-[rgb(245,245,246)] p-4 rounded">
                    <div className="flex items-center gap-2 mb-3">
                      <label className="text-sm text-gray-900">
                        关联字段
                      </label>
                      <button 
                        className="text-sm text-blue-600 hover:underline flex items-center gap-0.5"
                        onClick={() => setShowAddFieldDrawer(true)}
                      >
                        新增字段
                      </button>
                    </div>
                    
                    <div className="relative w-[534px]">
                      <button
                        type="button"
                        onClick={() => setShowEditRelatedFieldDropdown(!showEditRelatedFieldDropdown)}
                        className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white hover:border-gray-400 transition-colors flex items-center"
                      >
                        <span className={editColumnData.relatedField ? "text-gray-900" : "text-gray-400"}>
                          {editColumnData.relatedField || ''}
                        </span>
                      </button>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      {showEditRelatedFieldDropdown && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 max-h-[280px] overflow-y-auto">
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
                                      setEditColumnData({ ...editColumnData, relatedField: field });
                                      setShowEditRelatedFieldDropdown(false);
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
                    
                    {/* 分类字段 */}
                    <div className="mt-3">
                      <label className="text-sm text-gray-900 mb-2 block">
                        分类字段
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={editColumnData.isCategoryField === '是'}
                            onChange={() => setEditColumnData({ ...editColumnData, isCategoryField: '是' })}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">是</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={editColumnData.isCategoryField === '否'}
                            onChange={() => setEditColumnData({ ...editColumnData, isCategoryField: '否' })}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">否</span>
                        </label>
                      </div>
                    </div>

                    {/* 汇总方式 - 仅当分类字段为"否"时显示 */}
                    {editColumnData.isCategoryField === '否' && (
                      <div className="mt-3">
                        <label className="text-sm text-gray-900 mb-2 block">
                          汇总方式
                        </label>
                        <div className="relative w-[534px]">
                          <button
                            type="button"
                            onClick={() => setShowEditAggregationMethodDropdown(!showEditAggregationMethodDropdown)}
                            className="w-full h-8 px-3 pr-10 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-sm text-left bg-white hover:border-gray-400 transition-colors flex items-center"
                          >
                            <span className="text-gray-900">
                              {editColumnData.aggregationMethod}
                            </span>
                          </button>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          {showEditAggregationMethodDropdown && (
                            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded shadow-lg z-50">
                              <div className="py-1">
                                {['求和', '取一个'].map(method => (
                                  <div
                                    key={method}
                                    className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => {
                                      setEditColumnData({ ...editColumnData, aggregationMethod: method });
                                      setShowEditAggregationMethodDropdown(false);
                                    }}
                                  >
                                    {method}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
        </div>
      </StandardDrawer>

      {/* 选择负责人弹窗 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={(selected) => {
          setSelectedPersons(selected);
          if (selected.length > 0) {
            setModalData({ ...modalData, owner: selected[0].name });
          }
        }}
      />

      {/* 已离职人员选择弹窗 */}
      <PersonSelectorModal
        isOpen={showResignedPersonSelector}
        onClose={() => setShowResignedPersonSelector(false)}
        selectedPersons={selectedResignedPersons}
        onConfirm={(selected) => {
          setSelectedResignedPersons(selected);
          setShowResignedPersonSelector(false);
        }}
        multiple={true}
      />

      {/* 新增字段侧边栏 */}
      <StandardDrawer
        open={showAddFieldDrawer}
        onOpenChange={(open) => {
          setShowAddFieldDrawer(open);
          if (!open) {
            setAddFieldData(prev => ({
              ...prev,
              fieldName: '',
              fieldDescription: '',
              fieldGroup: ''
            }));
            setCustomFormula('');
          }
        }}
        shouldConfirmClose={!!addFieldData.fieldName || !!addFieldData.fieldDescription || !!customFormula}
        title="新增字段"
        showFooter={true}
        confirmText="保 存"
        cancelText="取 消"
        showBackButton={true}
        onBack={() => setShowAddFieldDrawer(false)}
        onInteractOutside={(e) => {
          // 关键修复：如果有任何上层弹窗（如自定义公式弹窗、分组设置、人员选择）���开，
          // 阻止 Radix UI 的点击外部关闭行为
          if (showCustomFormulaDialog || showGroupSettingModal || showFieldOwnerSelector) {
            e.preventDefault();
          }
        }}
        onConfirm={() => {
          // 1. 验证字段名称
          if (!addFieldData.fieldName.trim()) {
            toast.error('字段名称未填写');
            return;
          }

          // 2. 验证计算公式
          if (!customFormula.trim()) {
            toast.error('自定义公式未填写');
            return;
          }

          // 3. 添加到关联字段列表
          const newField = {
            name: addFieldData.fieldName,
            category: addFieldData.fieldGroup || '未分组'
          };
          setAddedFields(prev => [...prev, newField]);

          // 4. 关闭侧边栏
          setShowAddFieldDrawer(false);
          
          // 5. 重置表单
          setAddFieldData(prev => ({
            ...prev,
            fieldName: '',
            fieldDescription: '',
            fieldGroup: ''
          }));
          setCustomFormula('');
        }}
        contentClassName="!p-5"
      >
        <>
          {/* 字段名称 */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              字段名称
            </label>
            <div style={{ position: 'relative', width: '560px' }}>
              <input
                type="text"
                value={addFieldData.fieldName}
                onChange={(e) => {
                  if (e.target.value.length <= 30) {
                    setAddFieldData({ ...addFieldData, fieldName: e.target.value });
                  }
                }}
                placeholder="请输入"
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '4px 11px',
                  paddingRight: '60px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0089FF'}
                onBlur={(e) => e.target.style.borderColor = '#D9D9D9'}
              />
              <span style={{
                position: 'absolute',
                right: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '12px',
                color: '#8C8C8C',
                pointerEvents: 'none'
              }}>
                {addFieldData.fieldName.length}/30
              </span>
            </div>
          </div>

          {/* 负责人 */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              <span style={{ color: '#FF0000' }}>*</span> 负责人
              <span style={{ display: 'inline-block', marginLeft: '4px', verticalAlign: 'middle' }}>
                <InfoTooltip content="负责人可以删除修改规则并设置应用范围，默认为规则的创建者，也可以添加其他的管理者协同管理" />
              </span>
            </label>
            <button
              onClick={() => setShowFieldOwnerSelector(true)}
              style={{
                width: '560px',
                minHeight: '32px',
                padding: '4px 11px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #D9D9D9',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              {selectedFieldOwner.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                  {selectedFieldOwner.map(person => (
                    <div 
                      key={person.id}
                      className="flex items-center rounded"
                      style={{ 
                        backgroundColor: '#EEEFF0', 
                        padding: '2px 8px',
                        fontSize: '14px',
                        height: '24px',
                        lineHeight: '24px',
                        gap: '4px',
                        flexShrink: 1,
                        minWidth: 0
                      }}
                    >
                      <svg t="1768802131622" className="icon" viewBox="0 0 1126 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="14" height="14" style={{ flexShrink: 0 }}>
                        <path d="M574.63652881 526.37537848c246.1439488 0 398.54273081 173.27762546 398.54273081 296.28671091 0 49.55580757-33.5403099 73.57905465-104.05881174 75.50762211l-9.39128603 0.12577679H290.04700063C213.11391476 898.29548829 176.59690286 874.39801798 176.59690286 822.66208939c0-123.00908658 152.39878201-296.2867109 398.03962595-296.28671091z m0 68.46415758c-208.7884288 0-324.83790051 146.48730283-324.83790051 224.88777614 0 8.59470393 3.73135929 12.40991517 12.49376597 13.24842327l4.06676252 0.16770047H883.45893052c11.69718272 0 16.5605285-3.60558365 16.5605285-13.41612374 0-78.40047445-116.55257657-224.88777728-325.34100538-224.88777614zM575.72658819 59.78774413c116.76220302 0 210.88469789 93.07435918 210.88469788 211.47165356 0 119.36157696-94.62559858 217.29928192-210.88469788 217.29928191s-210.88469789-97.43460011-211.42972757-216.33499818C364.29686062 154.32949191 459.46749002 59.78774413 575.72658819 59.78774413z m-0.25155242 68.4641576c-79.99363869 0-146.06804878 63.13963293-145.48109312 145.64879472 0 83.51537152 66.66136576 149.71555726 145.48109312 149.71555728 79.40668302 0 145.48109312-67.20639545 145.48109425-150.76369181 0-82.46723698-65.52938041-144.64258617-145.48109425-144.64258617z" fill="#333333"></path>
                      </svg>
                      <span 
                        style={{ 
                          color: '#333333',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          minWidth: 0
                        }}
                      >
                        {person.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </button>
          </div>

          {/* 字段说明 */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '14px', color: '#000000', marginBottom: '8px' }}>
              字段说明
            </label>
            <div style={{ position: 'relative', width: '252px' }}>
              <input
                type="text"
                value={addFieldData.fieldDescription}
                onChange={(e) => {
                  if (e.target.value.length <= 100) {
                    setAddFieldData({ ...addFieldData, fieldDescription: e.target.value });
                  }
                }}
                placeholder="请输入"
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '4px 11px',
                  paddingRight: '70px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0089FF'}
                onBlur={(e) => e.target.style.borderColor = '#D9D9D9'}
              />
              <span style={{
                position: 'absolute',
                right: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '12px',
                color: '#8C8C8C',
                pointerEvents: 'none'
              }}>
                {addFieldData.fieldDescription.length}/100
              </span>
            </div>
          </div>

          {/* 字段分组 */}
          <div style={{ marginBottom: '25px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <label style={{ fontSize: '14px', color: '#000000' }}>
                字段分组
              </label>
              <button 
                className="text-sm hover:opacity-80 transition-opacity" 
                style={{ color: '#0189FF' }}
                onClick={() => setShowGroupSettingModal(true)}
              >
                分组设置
              </button>
            </div>
            <div style={{ position: 'relative', width: '200px' }}>
              <select 
                value={addFieldData.fieldGroup}
                onChange={(e) => setAddFieldData({ ...addFieldData, fieldGroup: e.target.value })}
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '4px 11px',
                  paddingRight: '32px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  appearance: 'none',
                  cursor: 'pointer'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0089FF'}
                onBlur={(e) => e.target.style.borderColor = '#D9D9D9'}
              >
                {fieldGroups.map((group) => (
                  <option key={group.id} value={group.name}>{group.name}</option>
                ))}
              </select>
              <ChevronDown 
                style={{
                  position: 'absolute',
                  right: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none'
                }}
                className="w-4 h-4 text-gray-400"
              />
            </div>
          </div>

          {/* 计算公式 */}
          <div style={{ marginBottom: '25px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <label style={{ fontSize: '14px', color: '#000000' }}>
                计算公式
              </label>
              <button 
                className="text-sm hover:opacity-80 transition-opacity" 
                style={{ color: '#0189FF' }}
                onClick={() => setShowCustomFormulaDialog(true)}
              >
                进入专家模式编辑
              </button>
            </div>
            
            {/* 公式显示区域 */}
            {customFormula && (
              <div
                onClick={() => setShowCustomFormulaDialog(true)}
                className="flex flex-wrap items-center"
                style={{
                  width: '100%',
                  minHeight: '32px',
                  padding: '4px 11px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  backgroundColor: '#FFFFFF',
                  color: '#000000',
                  cursor: 'pointer',
                  lineHeight: '22px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#0089FF'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#D9D9D9'}
              >
                {customFormula.split(/(#[^#]+#)/g).map((part, index) => {
                  if (part.startsWith('#') && part.endsWith('#')) {
                    return (
                      <span 
                        key={index}
                        style={{
                          backgroundColor: '#E6F3FF',
                          color: '#0089FF',
                          padding: '0 4px',
                          borderRadius: '2px',
                          margin: '0 2px',
                          display: 'inline-block',
                          lineHeight: '20px'
                        }}
                      >
                        {part}
                      </span>
                    );
                  }
                  return <span key={index}>{part}</span>;
                })}
              </div>
            )}
          </div>
        </>
      </StandardDrawer>

      {/* 字段负责人选择弹窗 */}
      <PersonSelectorModal
        isOpen={showFieldOwnerSelector}
        onClose={() => setShowFieldOwnerSelector(false)}
        selectedPersons={selectedFieldOwner}
        onConfirm={(selected) => {
          setSelectedFieldOwner(selected);
          if (selected.length > 0) {
            setAddFieldData({ ...addFieldData, fieldOwner: selected[0].name });
          }
          setShowFieldOwnerSelector(false);
        }}
      />

      {/* 字段分组设置弹窗 */}
      {showGroupSettingModal && (() => {
        // 定义事件处理函数 - 防止穿透的标准解决方案
        const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
          e.preventDefault();
          e.stopPropagation();
        };
      
        const handleOverlayClick = (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setShowGroupSettingModal(false);
        };
      
        const handleContentInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
          e.stopPropagation();
        };

        return (
          <div 
            className="fixed inset-0 z-[2000] flex items-center justify-center"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              pointerEvents: 'auto'
            }}
            onMouseDown={handleOverlayInteraction}
            onMouseUp={handleOverlayInteraction}
            onClick={handleOverlayClick}
            onPointerDown={handleOverlayInteraction}
            onPointerUp={handleOverlayInteraction}
            onTouchStart={handleOverlayInteraction}
            onTouchEnd={handleOverlayInteraction}
          >
            {/* 弹窗主体 */}
            <div 
              className="bg-white rounded-lg shadow-2xl"
              style={{ 
                width: '520px',
                pointerEvents: 'auto'
              }}
              onClick={handleContentInteraction}
              onMouseDown={handleContentInteraction}
              onMouseUp={handleContentInteraction}
              onPointerDown={handleContentInteraction}
              onPointerUp={handleContentInteraction}
              onTouchStart={handleContentInteraction}
              onTouchEnd={handleContentInteraction}
            >
              {/* 标题栏 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h3 className="text-base" style={{ color: '#262626' }}>字段分组设置</h3>
                <button
                  onClick={() => setShowGroupSettingModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 内容区域 */}
              <div className="px-6 py-5">
                <div className="flex flex-wrap gap-2">
                  {fieldGroups.map((group) => (
                    <div 
                      key={group.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded text-sm"
                      style={{ 
                        backgroundColor: '#F5F5F5',
                        color: '#262626'
                      }}
                    >
                      <span>{group.name}</span>
                      {group.deletable && (
                        <button
                          onClick={() => {
                            setFieldGroups(fieldGroups.filter(g => g.id !== group.id));
                          }}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  
                  {/* 添加分组按钮或输入框 */}
                  {showAddInput ? (
                    <input
                      type="text"
                      autoFocus
                      value={newGroupName}
                      placeholder="请输入分组名称"
                      className="px-3 py-1.5 border border-solid rounded text-sm outline-none"
                      style={{ 
                        borderColor: '#D9D9D9',
                        color: '#262626',
                        minWidth: '150px'
                      }}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddGroupComplete();
                        }
                        e.stopPropagation();
                      }}
                      onBlur={handleAddGroupComplete}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <button
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-dashed rounded text-sm hover:bg-gray-50 transition-colors"
                      style={{ 
                        borderColor: '#D9D9D9',
                        color: '#8C8C8C' 
                      }}
                      onClick={() => setShowAddInput(true)}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>添加分组</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 自定义公式弹窗 */}
      <CustomFormulaDialog
        isOpen={showCustomFormulaDialog}
        onClose={() => setShowCustomFormulaDialog(false)}
        onConfirm={(formula) => {
          setCustomFormula(formula);
          setShowCustomFormulaDialog(false);
        }}
        initialFormula={customFormula}
      />
      </div>
    </div>
  );
}
