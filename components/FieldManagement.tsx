import { useState } from 'react';
import { ChevronLeft, Search, Plus, X, ChevronDown, Info, User } from 'lucide-react';
import { PersonSelectorModal } from './schedule-enhanced/PersonSelectorModal';
import { CustomFormulaDialog } from './CustomFormulaDialog';
import { toast } from "sonner@2.0.3";
import { StandardDrawer } from './shared/StandardDrawer';
import { InfoTooltip } from './ui/info-tooltip';

interface FieldManagementProps {
  onBack?: () => void;
}

export function FieldManagement({ onBack }: FieldManagementProps = {}) {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  // 移除旧的编辑模态框状态
  // const [showEditModal, setShowEditModal] = useState(false);
  // const [editingField, setEditingField] = useState<{ id: number; name: string; description: string; group: string } | null>(null);
  
  // 新增字段侧边栏状态
  const [showAddFieldDrawer, setShowAddFieldDrawer] = useState(false);
  const [addFieldData, setAddFieldData] = useState({
    fieldName: '',
    fieldOwner: '赵佳宇',
    fieldDescription: '',
    fieldGroup: '基础信息'
  });
  const [showFieldOwnerSelector, setShowFieldOwnerSelector] = useState(false);
  const [selectedFieldOwner, setSelectedFieldOwner] = useState<Array<{id: string; name: string; avatar: string; avatarColor?: string}>>([ 
    { id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }
  ]);
  
  // 编辑字段侧边栏状态
  const [showEditFieldDrawer, setShowEditFieldDrawer] = useState(false);
  const [editingField, setEditingField] = useState<{ id: number; name: string; description: string; group: string; owner: string } | null>(null);
  const [editFieldData, setEditFieldData] = useState({
    fieldName: '',
    fieldOwner: '赵佳宇',
    fieldDescription: '',
    fieldGroup: '基础信息'
  });
  const [showEditFieldOwnerSelector, setShowEditFieldOwnerSelector] = useState(false);
  const [selectedEditFieldOwner, setSelectedEditFieldOwner] = useState<Array<{id: string; name: string; avatar: string; avatarColor?: string}>>([ 
    { id: '1', name: '赵佳宇', avatar: '赵', avatarColor: '#FFB800' }
  ]);
  
  // 负责人选择器状态（保留用于其他用途）
  const [showPersonSelector, setShowPersonSelector] = useState(false);
  const [selectedPersons, setSelectedPersons] = useState<Array<{ id: string; name: string; avatar: string; avatarColor?: string }>>([
    { id: '1', name: '潘姗姗', avatar: '潘', avatarColor: '#1890FF' }
  ]);

  // 字段分组设置弹窗状态
  const [showGroupSettingModal, setShowGroupSettingModal] = useState(false);
  const [fieldGroups, setFieldGroups] = useState([
    { id: 1, name: '基础信息', deletable: false },
    { id: 2, name: '出勤统计', deletable: false },
    { id: 3, name: '异常统计', deletable: false },
    { id: 4, name: '请假统计', deletable: false },
    { id: 5, name: '加班统计', deletable: false },
    { id: 6, name: '123456', deletable: true }
  ]);
  
  // 添加分组输入框状态
  const [showAddInput, setShowAddInput] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // 自定义公式弹窗状态
  const [showCustomFormulaDialog, setShowCustomFormulaDialog] = useState(false);

  // 自定义公式内容状态（用于新增）
  const [customFormula, setCustomFormula] = useState('');
  
  // 自定义公式内容状态（用于编辑）
  const [editCustomFormula, setEditCustomFormula] = useState('');
  
  // 删除确认对话框状态
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingField, setDeletingField] = useState<{ id: number; name: string } | null>(null);

  // 字段数据管理 - 改为可变的state
  const [allFieldData, setAllFieldData] = useState([
    // 初始数据
    { id: 0, name: '加班总时长', description: '统计计为加班的总时长', group: '加班统计', owner: '赵佳宇' },
    { id: 1, name: '工作日（转加班费）', description: '', group: '加班统计', owner: '赵佳宇' },
    { id: 2, name: '休息日（转加班费）', description: '', group: '加班统计', owner: '赵佳宇' },
    { id: 3, name: '节假日（转加班费）', description: '', group: '加班统计', owner: '赵佳宇' },
    { id: 4, name: '工作日（转调休）', description: '', group: '加班统计', owner: '赵佳宇' },
    { id: 5, name: '休息日（转调休）', description: '', group: '加班统计', owner: '赵佳宇' },
    { id: 6, name: '节假日（转调休）', description: '', group: '出勤统计', owner: '赵佳宇' },
    { id: 7, name: '应出勤天数', description: '计为应出勤的天数', group: '出勤统计', owner: '赵佳宇' },
    { id: 8, name: '补卡次数', description: '已通的补卡次数', group: '出勤统计', owner: '赵佳宇' },
    { id: 9, name: '出勤班次', description: '当天所上的班次', group: '出勤统计', owner: '赵佳宇' },
    { id: 10, name: '迟到次数', description: '统计迟到的次数', group: '假勤统计', owner: '赵佳宇' },
    { id: 11, name: '早退次数', description: '统计早退的次数', group: '假勤统计', owner: '赵佳宇' },
    { id: 12, name: '旷工天数', description: '统计旷工的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 13, name: '请假天数', description: '统计请假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 14, name: '病假天数', description: '计病假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 15, name: '事假天数', description: '统计事假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 16, name: '年假天数', description: '统计年假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 17, name: '调休天数', description: '统计调休的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 18, name: '婚假天数', description: '计婚假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 19, name: '产假天数', description: '统计产假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 20, name: '陪产假天数', description: '统计陪产假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 21, name: '丧假天数', description: '统计丧假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 22, name: '工伤假天数', description: '统计工伤假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 23, name: '探亲假天数', description: '统计探亲假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 24, name: '哺乳假天数', description: '统计哺乳假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 25, name: '产检假天数', description: '统计产检假的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 26, name: '其他假期天数', description: '统计其他类型假期的天数', group: '假勤统计', owner: '赵佳宇' },
    { id: 27, name: '外出次数', description: '统计外出的次数', group: '外勤统计', owner: '赵佳宇' },
    { id: 28, name: '出差天数', description: '统计出差的天数', group: '外勤统计', owner: '赵佳宇' },
    { id: 29, name: '外出时长', description: '外出的总时长（小时）', group: '外勤统计', owner: '赵佳宇' },
    { id: 30, name: '迟到时长', description: '统计迟到的总时长（分钟）', group: '假勤统计', owner: '赵佳宇' },
    { id: 31, name: '早退时长', description: '统计早退的总时长（分钟）', group: '假勤统计', owner: '赵佳宇' },
    { id: 32, name: '旷工时长', description: '统计旷工的总时长（小时）', group: '假勤统计', owner: '赵佳宇' },
    { id: 33, name: '实际出勤天数', description: '实际打卡出勤的天数', group: '出勤统计', owner: '赵佳宇' },
    { id: 34, name: '正常出勤天数', description: '无异常的正常出勤天数', group: '出勤统计', owner: '赵佳宇' },
    { id: 35, name: '异常天数', description: '存在考勤异常的天数', group: '出勤统计', owner: '赵佳宇' },
    { id: 36, name: '缺卡天数', description: '存在缺卡的天数', group: '出勤统计', owner: '赵佳宇' },
    { id: 37, name: '打卡次数', description: '打卡的总次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 38, name: '缺卡次数', description: '未打卡的次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 39, name: '正常打卡次数', description: '正常范围内打卡的次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 40, name: '迟到打卡次数', description: '迟到状态的打卡次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 41, name: '早退打卡次数', description: '早退状态的打卡次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 42, name: '外勤打卡次数', description: '在外勤地点打卡的次数', group: '打卡统计', owner: '赵佳宇' },
    { id: 43, name: '实际工作时长', description: '实际工作的总时长', group: '时长统计', owner: '赵佳宇' },
    { id: 44, name: '标准工作时长', description: '标准应工作的时长', group: '时长统计', owner: '赵佳宇' },
    { id: 45, name: '工作时长差异', description: '实际与标准工作时长的差值', group: '时长统计', owner: '赵佳宇' },
    { id: 46, name: '休息时长', description: '午休及其他休息的时长', group: '时长统计', owner: '赵佳宇' },
    { id: 47, name: '加班申请次数', description: '提交加班申请的次数', group: '加班统计', owner: '赵佳宇' },
    { id: 48, name: '补卡申请次数', description: '提交补卡申请的次数', group: '出勤统计', owner: '赵佳宇' },
    { id: 49, name: '请假申请次数', description: '提交请假申请的次数', group: '假勤统计', owner: '赵佳宇' },
  ]);

  // 搜索过滤逻辑
  const filteredData = searchText
    ? allFieldData.filter(field => 
        field.name.toLowerCase().includes(searchText.toLowerCase())
      )
    : allFieldData;

  // 分页逻辑
  const pageSize = 10;
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const fieldData = filteredData.slice(startIndex, endIndex);

  // 搜索时重置页码
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1); // 搜索时重置到第一页
  };

  return (
    <div className="bg-white" style={{ minHeight: '100vh', paddingBottom: '80px' }}>
      {/* 标题栏 - 页面标准一规范：高度48px，左右padding 24px */}
      <div 
        className="bg-white flex items-center gap-3 border-b sticky top-0 z-10"
        style={{ 
          height: '48px',
          paddingLeft: '24px',
          paddingRight: '24px',
          borderBottomColor: '#E8E8E8'
        }}
      >
        <ChevronLeft 
          className="w-5 h-5 cursor-pointer" 
          style={{ color: '#8C8C8C' }}
          onClick={onBack}
        />
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>字段管理</h1>
      </div>

      {/* 内容区域 - 页面标准一规范：距标题栏20px */}
      <div style={{ marginTop: '20px', paddingLeft: '24px', paddingRight: '24px' }}>
        {/* 操作栏 - 页面标准一规范：高度32px */}
        <div className="flex items-center justify-between" style={{ marginBottom: '13px', height: '32px' }}>
          {/* 新增字段按钮 */}
          <button 
            className="rounded text-sm flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            style={{ 
              backgroundColor: '#1890FF',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              padding: '0 16px',
              fontSize: '14px',
              height: '30px'
            }}
            onClick={() => setShowAddFieldDrawer(true)}
          >
            <Plus className="w-4 h-4" />
            <span>新增字段</span>
          </button>

          {/* 搜索框 */}
          <div 
            className="flex items-center border rounded bg-white"
            style={{ 
              borderColor: '#D9D9D9',
              width: '200px',
              height: '30px'
            }}
          >
            <input
              type="text"
              className="text-sm outline-none bg-transparent border-0 rounded focus:outline-none"
              placeholder="请输入字段名称"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ 
                paddingLeft: '12px',
                paddingRight: '8px',
                flex: 1,
                height: '100%'
              }}
            />
            <div style={{ height: '20px', width: '1px', backgroundColor: '#D9D9D9' }}></div>
            <div className="flex items-center justify-center" style={{ width: '32px', height: '30px' }}>
              <Search className="w-4 h-4" style={{ color: '#8C8C8C' }} />
            </div>
          </div>
        </div>

        {/* 表格容器 */}
        <div className="bg-white mb-5">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F1F2F3' }}>
                <th 
                  className="px-4 text-left text-sm"
                  style={{ 
                    color: '#171A1D99', 
                    fontWeight: 500,
                    height: '42px',
                    borderBottom: '1px solid #F0F0F0',
                    width: '230px'
                  }}
                >
                  名称
                </th>
                <th 
                  className="px-4 text-left text-sm"
                  style={{ 
                    color: '#171A1D99', 
                    fontWeight: 500,
                    height: '42px',
                    borderBottom: '1px solid #F0F0F0',
                    width: '300px'
                  }}
                >
                  字段描述
                </th>
                <th 
                  className="px-4 text-left text-sm"
                  style={{ 
                    color: '#171A1D99', 
                    fontWeight: 500,
                    height: '42px',
                    borderBottom: '1px solid #F0F0F0'
                  }}
                >
                  字段分组
                </th>
                <th 
                  className="px-4 text-left text-sm"
                  style={{ 
                    color: '#171A1D99', 
                    fontWeight: 500,
                    height: '42px',
                    borderBottom: '1px solid #F0F0F0',
                    width: '100px'
                  }}
                >
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {fieldData.map((field, index) => (
                <tr 
                  key={field.id}
                  className="transition-colors"
                  style={{
                    borderBottom: '1px solid #F0F0F0',
                    height: '48px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#EAEBED';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                  }}
                >
                  <td 
                    className="px-4 text-sm"
                    style={{ color: '#262626', verticalAlign: 'middle' }}
                  >
                    {field.name}
                  </td>
                  <td 
                    className="px-4 text-sm"
                    style={{ color: '#595959', verticalAlign: 'middle' }}
                  >
                    {field.description}
                  </td>
                  <td 
                    className="px-4 text-sm"
                    style={{ color: '#262626', verticalAlign: 'middle' }}
                  >
                    {field.group}
                  </td>
                  <td 
                    className="px-4 text-sm"
                    style={{ verticalAlign: 'middle' }}
                  >
                    <div className="flex items-center gap-3">
                      <a 
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ color: '#1890FF' }}
                        onClick={() => {
                          setEditingField(field);
                          setEditFieldData({
                            fieldName: field.name,
                            fieldOwner: field.owner,
                            fieldDescription: field.description,
                            fieldGroup: field.group
                          });
                          setSelectedEditFieldOwner([{ 
                            id: '1', 
                            name: field.owner, 
                            avatar: field.owner.charAt(0), 
                            avatarColor: '#FFB800' 
                          }]);
                          setEditCustomFormula(''); // 如果需要从字段加载公式，这里可以填充
                          setShowEditFieldDrawer(true);
                        }}
                      >
                        编辑
                      </a>
                      <a 
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ color: '#1890FF' }}
                        onClick={() => {
                          setDeletingField({ id: field.id, name: field.name });
                          setShowDeleteConfirm(true);
                        }}
                      >
                        删除
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 底部分页器 */}
        <div 
          className="flex items-center justify-between bg-white"
          style={{ 
            paddingTop: '12px',
            paddingBottom: '12px',
            marginTop: '-15px'
          }}
        >
          <span className="text-sm" style={{ color: '#595959' }}>共{totalItems}项</span>
          
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded bg-white transition-colors"
              style={{
                color: currentPage === 1 ? '#D9D9D9' : '#595959',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
              }}
              onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className="w-8 h-8 flex items-center justify-center border rounded bg-white text-sm transition-colors"
                style={
                  currentPage === page
                    ? { 
                        borderColor: '#0089FF',
                        color: '#0089FF'
                      }
                    : { 
                        borderColor: '#D9D9D9',
                        color: '#595959'
                      }
                }
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded bg-white transition-colors"
              style={{
                color: currentPage === totalPages ? '#D9D9D9' : '#595959',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
              }}
              onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
            >
              <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* 人员选择器模态框 */}
      <PersonSelectorModal
        isOpen={showPersonSelector}
        onClose={() => setShowPersonSelector(false)}
        selectedPersons={selectedPersons}
        onConfirm={(persons) => {
          setSelectedPersons(persons);
          setShowPersonSelector(false);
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

        const handleContentClick = (e: React.MouseEvent) => {
          e.stopPropagation();
        };

        return (
          <>
            {/* 遮罩层 */}
            <div 
              className="fixed inset-0 z-[3000]"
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
            />
            
            {/* 弹窗主体 */}
            <div 
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-2xl z-[3001]"
              style={{ 
                width: '520px',
                pointerEvents: 'auto'
              }}
              onClick={handleContentClick}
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
                        minWidth: '150px',
                        pointerEvents: 'auto',
                        cursor: 'text'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.focus();
                      }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                      }}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') {
                          handleAddGroupComplete();
                        }
                      }}
                      onBlur={handleAddGroupComplete}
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
          </>
        );
      })()}

      {/* 自定义公式弹窗 */}
      <CustomFormulaDialog
        isOpen={showCustomFormulaDialog}
        onClose={() => setShowCustomFormulaDialog(false)}
        onConfirm={(formula) => {
          setCustomFormula(formula);
        }}
        initialFormula={customFormula}
      />

      {/* 新增字段侧边栏 - 完全复用 DailyStatisticsSettings 的实现 */}
      <StandardDrawer
        open={showAddFieldDrawer}
        onOpenChange={(open) => {
          setShowAddFieldDrawer(open);
          if (!open) {
            setAddFieldData(prev => ({
              ...prev,
              fieldName: '',
              fieldDescription: '',
              fieldGroup: '基础信息'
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
          if (showCustomFormulaDialog || showGroupSettingModal || showFieldOwnerSelector) {
            e.preventDefault();
          }
        }}
        onConfirm={() => {
          if (!addFieldData.fieldName.trim()) {
            toast.error('字段名称未填写');
            return;
          }

          if (!customFormula.trim()) {
            toast.error('自定义公式未填写');
            return;
          }

          // 添加新字段到列表顶部
          const newId = Math.max(...allFieldData.map(f => f.id), -1) + 1;
          const newField = {
            id: newId,
            name: addFieldData.fieldName.trim(),
            description: addFieldData.fieldDescription.trim(),
            group: addFieldData.fieldGroup,
            owner: selectedFieldOwner[0]?.name || '赵佳宇'
          };
          
          setAllFieldData([newField, ...allFieldData]);
          
          toast.success('字段已保存');
          setShowAddFieldDrawer(false);
          
          // 重置第一页以显示新增的字段
          setCurrentPage(1);
          
          setAddFieldData(prev => ({
            ...prev,
            fieldName: '',
            fieldDescription: '',
            fieldGroup: '基础信息'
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

      {/* 字段负责人选择器 */}
      <PersonSelectorModal
        isOpen={showFieldOwnerSelector}
        onClose={() => setShowFieldOwnerSelector(false)}
        selectedPersons={selectedFieldOwner}
        onConfirm={(persons) => {
          setSelectedFieldOwner(persons);
          setShowFieldOwnerSelector(false);
        }}
      />

      {/* 编辑字段侧边栏 */}
      <StandardDrawer
        open={showEditFieldDrawer}
        onOpenChange={(open) => {
          setShowEditFieldDrawer(open);
          if (!open) {
            setEditFieldData(prev => ({
              ...prev,
              fieldName: '',
              fieldDescription: '',
              fieldGroup: '基础信息'
            }));
            setEditCustomFormula('');
          }
        }}
        shouldConfirmClose={!!editFieldData.fieldName || !!editFieldData.fieldDescription || !!editCustomFormula}
        title="编辑字段"
        showFooter={true}
        confirmText="保 存"
        cancelText="取 消"
        showBackButton={true}
        onBack={() => setShowEditFieldDrawer(false)}
        onInteractOutside={(e) => {
          if (showCustomFormulaDialog || showGroupSettingModal || showEditFieldOwnerSelector) {
            e.preventDefault();
          }
        }}
        onConfirm={() => {
          if (!editFieldData.fieldName.trim()) {
            toast.error('字段名称未填写');
            return;
          }

          if (!editCustomFormula.trim()) {
            toast.error('自定义公式未填写');
            return;
          }

          // 更新字段数据
          if (editingField) {
            const updatedFields = allFieldData.map(field => {
              if (field.id === editingField.id) {
                return {
                  ...field,
                  name: editFieldData.fieldName.trim(),
                  description: editFieldData.fieldDescription.trim(),
                  group: editFieldData.fieldGroup,
                  owner: selectedEditFieldOwner[0]?.name || field.owner
                };
              }
              return field;
            });
            
            setAllFieldData(updatedFields);
          }

          toast.success('字段已保存');
          setShowEditFieldDrawer(false);
          
          setEditFieldData(prev => ({
            ...prev,
            fieldName: '',
            fieldDescription: '',
            fieldGroup: '基础信息'
          }));
          setEditCustomFormula('');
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
                value={editFieldData.fieldName}
                onChange={(e) => {
                  if (e.target.value.length <= 30) {
                    setEditFieldData({ ...editFieldData, fieldName: e.target.value });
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
                {editFieldData.fieldName.length}/30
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
              onClick={() => setShowEditFieldOwnerSelector(true)}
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
              {selectedEditFieldOwner.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap', overflow: 'hidden', flex: 1 }}>
                  {selectedEditFieldOwner.map(person => (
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
                value={editFieldData.fieldDescription}
                onChange={(e) => {
                  if (e.target.value.length <= 100) {
                    setEditFieldData({ ...editFieldData, fieldDescription: e.target.value });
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
                {editFieldData.fieldDescription.length}/100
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
                value={editFieldData.fieldGroup}
                onChange={(e) => setEditFieldData({ ...editFieldData, fieldGroup: e.target.value })}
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
            {editCustomFormula && (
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
                {editCustomFormula.split(/(#[^#]+#)/g).map((part, index) => {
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

      {/* 字段负责人选择器 */}
      <PersonSelectorModal
        isOpen={showEditFieldOwnerSelector}
        onClose={() => setShowEditFieldOwnerSelector(false)}
        selectedPersons={selectedEditFieldOwner}
        onConfirm={(persons) => {
          setSelectedEditFieldOwner(persons);
          setShowEditFieldOwnerSelector(false);
        }}
      />

      {/* 删除确认对话框 */}
      {showDeleteConfirm && (() => {
        // 定义事件处理函数 - 防止穿透的标准解决方案
        const handleOverlayInteraction = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
          e.preventDefault();
          e.stopPropagation();
        };

        const handleOverlayClick = (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setShowDeleteConfirm(false);
        };

        const handleContentClick = (e: React.MouseEvent) => {
          e.stopPropagation();
        };

        return (
          <>
            {/* 遮罩层 */}
            <div 
              className="fixed inset-0 z-[3000]"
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
            />
            
            {/* 弹窗主体 */}
            <div 
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-2xl z-[3001]"
              style={{ 
                width: '520px',
                pointerEvents: 'auto'
              }}
              onClick={handleContentClick}
            >
              {/* 标题栏 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h3 className="text-base" style={{ color: '#262626' }}>删除字段</h3>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 内容区域 */}
              <div className="px-6 py-5">
                <p className="text-sm" style={{ color: '#595959' }}>
                  确认删除字段 <span className="font-bold">{deletingField?.name}</span> 吗？
                </p>
              </div>

              {/* 操作栏 */}
              <div className="flex items-center justify-end px-6 py-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-sm hover:opacity-80 transition-opacity"
                  style={{ color: '#595959' }}
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (deletingField) {
                      setAllFieldData(allFieldData.filter(field => field.id !== deletingField.id));
                      toast.success('字段已删除');
                    }
                    setShowDeleteConfirm(false);
                  }}
                  className="text-sm hover:opacity-80 transition-opacity"
                  style={{ color: '#FF0000' }}
                >
                  删除
                </button>
              </div>
            </div>
          </>
        );
      })()}
    </div>
  );
}