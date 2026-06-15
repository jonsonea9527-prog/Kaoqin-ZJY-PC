import { Search, ChevronLeft, ChevronRight, AlertCircle, PlayCircle, ChevronDown, X, Check, Minus } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AddAttendanceGroup } from './AddAttendanceGroup';
import { EditAttendanceGroup } from './EditAttendanceGroup';
import { ScheduleManagement } from './schedule-enhanced/ScheduleManagement';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import videoButtonImg from "/assets/video-help-badge.png";
import exportFeatureImg from "/assets/export-feature-preview.png";
import { useState, useEffect } from 'react';

interface AttendanceGroupManagementProps {
  isFullscreen: boolean;
  onFullscreenToggle: () => void;
  onShowDocument?: () => void;
  autoShowAddForm?: boolean;
  onNavigateToSchedule?: () => void;
}

export function AttendanceGroupManagement({
  isFullscreen,
  onFullscreenToggle,
  onShowDocument,
  autoShowAddForm,
  onNavigateToSchedule,
}: AttendanceGroupManagementProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<{ 
    id: number; 
    name: string;
    count: string;
    type: string;
    schedule: string;
  } | null>(null);
  const [deleteGroup, setDeleteGroup] = useState<{ id: number; name: string } | null>(null);
  const [showSchedulePage, setShowSchedulePage] = useState<{ groupId: number; groupName: string } | null>(null);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [selectedType, setSelectedType] = useState('全部类型');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [showVersionUpgradeModal, setShowVersionUpgradeModal] = useState(false);

  // Auto-open add form when navigating from dashboard
  useEffect(() => {
    if (autoShowAddForm) {
      setShowAddForm(true);
    }
  }, [autoShowAddForm]);

  const [attendanceGroups, setAttendanceGroups] = useState([
    {
      id: 1,
      name: '办公室打卡门考勤',
      count: '0人',
      type: '排班制',
      schedule: '0001: 12:05~23:57\n测试班次0000019c: 12:00~12:30\n测试班次XSC001: 09:00~11:00\n测试班次XSC012: 21:00~次日08:00\n测试班次XSC0013: 16:00~23:00 5个班'
    },
    {
      id: 2,
      name: '假期工作组的测试',
      count: '1人',
      type: '固定班制',
      schedule: '周六、周日 休息\n周一、周二、周三、周四、周五  A1C: 08:00~13:00 16:00~23:00'
    },
    {
      id: 3,
      name: '人事',
      count: '2人',
      type: '排班制',
      schedule: '人事测试: 08:30~17:30\n班次1: 16:00~17:00'
    },
    {
      id: 4,
      name: '运营测试',
      count: '5人',
      type: '排班制',
      schedule: '测试测试: 09:00~21:00'
    },
    {
      id: 5,
      name: 'pass考勤组',
      count: '0人',
      type: '固定班制',
      schedule: '周一、周二、周三、周四、周五、周六、周日  SsO02: 10:00~14:00'
    },
    {
      id: 6,
      name: '刘骏霖',
      count: '1人',
      type: '排班制',
      schedule: 'A2D: 12:00~次日06:00'
    },
    {
      id: 7,
      name: '789',
      count: '0人',
      type: '固定班制',
      schedule: '周一、周二、周三、周四、周五、周六、周日  789: 14:40~14:50'
    },
    {
      id: 8,
      name: '排班组-本排班一卡',
      count: '2人',
      type: '排班制',
      schedule: '班次A: 06:00~09:00\n班次Bb: 11:00~14:00\n班次C: 16:00~19:00'
    },
    {
      id: 9,
      name: '排班组-灯塔未打卡',
      count: '1人',
      type: '班制',
      schedule: '班次A: 06:00~09:00\n班次Bb: 11:00~14:00\n班次C: 16:00~19:00'
    },
    {
      id: 10,
      name: '排班组-灯塔打卡',
      count: '2人',
      type: '排班制',
      schedule: '班次A: 06:00~09:00\n班次Bb: 11:00~14:00\n班次C: 16:00~19:00'
    },
    {
      id: 11,
      name: '研发部自由工时',
      count: '8人',
      type: '自由工时',
      schedule: '无需打卡，每日工作8小时'
    },
    {
      id: 12,
      name: '设计团队弹性工作制',
      count: '5人',
      type: '自由工时',
      schedule: '弹性工作时间，按项目完成度考核'
    },
    {
      id: 13,
      name: '远程办公组',
      count: '12人',
      type: '自由工时',
      schedule: '远程办公，自主安排工作时间'
    }
  ]);

  // Sort attendance groups based on sortOrder
  const sortedGroups = sortOrder
    ? [...attendanceGroups].sort((a, b) => {
        if (sortOrder === 'asc') {
          return a.name.localeCompare(b.name, 'zh-CN');
        } else {
          return b.name.localeCompare(a.name, 'zh-CN');
        }
      })
    : attendanceGroups;

  // Filter by selected type
  const filteredGroups = selectedType === '全部类型' 
    ? sortedGroups 
    : sortedGroups.filter(group => group.type === selectedType);

  // Calculate total pages
  const totalPages = Math.ceil(filteredGroups.length / pageSize);

  // Reset to page 1 when filter changes
  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setCurrentPage(1);
    setShowTypeDropdown(false);
  };

  // Paginate the filtered groups
  const paginatedGroups = filteredGroups.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Handle adding new attendance group
  const handleAddGroup = (newGroup: {
    name: string;
    count: string;
    type: string;
    schedule: string;
  }) => {
    const newId = Math.max(...attendanceGroups.map(g => g.id)) + 1;
    const groupWithId = {
      id: newId,
      ...newGroup
    };
    // Add new group at the beginning of the array
    setAttendanceGroups([groupWithId, ...attendanceGroups]);
    // Reset to page 1 to show the newly added group
    setCurrentPage(1);
  };

  // Show different views based on state
  if (showAddForm) {
    return (
      <div className="p-6 h-full">
        <AddAttendanceGroup 
          onBack={() => setShowAddForm(false)}
          onSave={handleAddGroup}
        />
      </div>
    );
  }

  if (editingGroup) {
    return (
      <div className="p-6 h-full">
        <EditAttendanceGroup 
          isEditMode={true}
          initialData={{
            name: editingGroup.name,
            count: editingGroup.count,
            type: editingGroup.type,
            schedule: editingGroup.schedule
          }}
          onBack={() => setEditingGroup(null)}
          onSave={(updatedGroup) => {
            // Update the group in the list
            setAttendanceGroups(attendanceGroups.map(g => 
              g.id === editingGroup.id 
                ? { ...g, ...updatedGroup }
                : g
            ));
            setEditingGroup(null);
          }}
        />
      </div>
    );
  }

  if (showSchedulePage) {
    return (
      <div className="h-full">
        <ScheduleManagement />
      </div>
    );
  }

  return (
    <div className="bg-[rgb(255,255,255)] h-full flex flex-col">
      {/* 固定标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center gap-[4px] flex-shrink-0 h-[48px]">
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤组管理</h1>
        <img 
          src={videoButtonImg}
          alt="视频说明"
          className="cursor-pointer"
          style={{ width: '58px', height: '16px', objectFit: 'cover' }}
          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L7e3RmQ6RYYr4r7GaP', '_blank')}
        />
      </div>

      {/* 可动内容区域 */}
      <div className="flex-1 overflow-auto p-[20px]">
        <div className="mb-[60px]">
          <div className="mb-[13px] flex items-center justify-between gap-3">
            <div className="flex gap-3">
              <Button 
                className="bg-[#1890FF] hover:bg-[#0189FF] rounded-[5px] text-[14px]" 
                onClick={() => setShowAddForm(true)}
                style={{ width: '125px', height: '32px' }}
              >
                + 新增考勤组
              </Button>
              <Button 
                variant="outline" 
                className="text-gray-600 border-gray-300 relative rounded-[5px] text-[14px]"
                style={{ width: '136px', height: '32px' }}
                onClick={() => setShowVersionUpgradeModal(true)}
              >
                导出考勤组 
                <span className="ml-1 text-xs text-[#1890FF] bg-white border border-[#1890FF] px-1.5 py-0.5 rounded-[5px] text-[10px]">付费</span>
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative" style={{ width: '100px', height: '32px' }}>
                <button
                  onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                  className="w-full h-full px-2 border border-[#D9D9D9] rounded-[5px] bg-white flex items-center justify-between hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] transition-all text-[14px] text-[#333333]"
                >
                  <span>{selectedType}</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showTypeDropdown ? 'transform rotate-180' : ''}`} />
                </button>
                
                {/* 下拉选项 */}
                {showTypeDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] rounded-[5px] shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-10">
                    <div
                      className="px-3 py-2 hover:bg-[#F5F7FA] transition-colors cursor-pointer text-[14px] text-[#333333]"
                      onClick={() => handleTypeChange('全部类型')}
                    >
                      全部类型
                    </div>
                    <div
                      className="px-3 py-2 hover:bg-[#F5F7FA] transition-colors cursor-pointer text-[14px] text-[#333333]"
                      onClick={() => handleTypeChange('固定班制')}
                    >
                      固定班制
                    </div>
                    <div
                      className="px-3 py-2 hover:bg-[#F5F7FA] transition-colors cursor-pointer text-[14px] text-[#333333]"
                      onClick={() => handleTypeChange('排班制')}
                    >
                      排班制
                    </div>
                    <div
                      className="px-3 py-2 hover:bg-[#F5F7FA] transition-colors cursor-pointer text-[14px] text-[#333333]"
                      onClick={() => handleTypeChange('自由工时')}
                    >
                      自由工时
                    </div>
                  </div>
                )}
              </div>
              <div className="relative" style={{ width: '168px', height: '32px' }}>
                <input
                  type="text"
                  placeholder="请输入考勤组..."
                  className="w-full h-full pl-3 pr-10 border border-gray-200 rounded-[5px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1890FF]"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          <Card className="border-l-0 border-r-0 border-t-0 border-b-0">
          <table className="w-full">
            <thead style={{ backgroundColor: '#F1F2F3' }}>
              <tr style={{ height: '44px' }}>
                <th className="px-4 text-left text-sm font-normal" style={{ color: '#171A1D99', width: '185px' }}>
                  <div className="flex items-center justify-between">
                    <span>名称</span>
                    <button
                      onClick={() => {
                        if (sortOrder === null || sortOrder === 'desc') {
                          setSortOrder('asc');
                        } else {
                          setSortOrder('desc');
                        }
                      }}
                      className="flex flex-col items-center justify-center cursor-pointer"
                      style={{ gap: '2px' }}
                    >
                      <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 0L7.4641 4.5H0.535898L4 0Z" fill={sortOrder === 'asc' ? '#1890FF' : '#BFBFBF'} />
                      </svg>
                      <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 5L0.535898 0.5H7.4641L4 5Z" fill={sortOrder === 'desc' ? '#1890FF' : '#BFBFBF'} />
                      </svg>
                    </button>
                  </div>
                </th>
                <th className="px-4 text-left text-sm font-normal" style={{ color: '#171A1D99', width: '80px' }}>人数</th>
                <th className="px-4 text-left text-sm font-normal" style={{ color: '#171A1D99', width: '148px' }}>类型</th>
                <th className="px-4 text-left text-sm font-normal" style={{ color: '#171A1D99', width: '288px' }}>考勤时间</th>
                <th className="px-4 text-left text-sm font-normal" style={{ color: '#171A1D99', width: '225px' }}>操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedGroups.map((group) => (
                <tr key={group.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <span 
                      className="text-sm text-[#007FFF] hover:underline cursor-pointer"
                      onClick={() => setEditingGroup({ id: group.id, name: group.name, count: group.count, type: group.type, schedule: group.schedule })}
                    >
                      {group.name}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{group.count}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{group.type}</td>
                  <td className="px-4 py-4 text-sm text-gray-700 whitespace-pre-line max-w-md">
                    {group.schedule}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button
                        className="text-[#007FFF] text-sm hover:underline cursor-pointer"
                        onClick={() => setEditingGroup({ id: group.id, name: group.name, count: group.count, type: group.type, schedule: group.schedule })}
                      >
                        编辑
                      </button>
                      {/* 只有排班制类型才显示排班按钮 */}
                      {group.type === '排班制' && (
                        <div className="relative group/schedule">
                          <button
                            className={`text-sm ${group.count === '0人' ? 'text-gray-400 cursor-default' : 'text-[#007FFF] hover:underline cursor-pointer'}`}
                            onClick={() => {
                              // 如果人数为0，不执行任何操作
                              if (group.count === '0人') return;
                              
                              setShowSchedulePage({ groupId: group.id, groupName: group.name });
                              if (onNavigateToSchedule) {
                                onNavigateToSchedule();
                              }
                            }}
                            disabled={group.count === '0人'}
                          >
                            排班
                          </button>
                          {/* 人数为0时显示提示tooltip */}
                          {group.count === '0人' && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded whitespace-nowrap opacity-0 group-hover/schedule:opacity-100 transition-opacity pointer-events-none z-10">
                              无法修改排班
                            </div>
                          )}
                        </div>
                      )}
                      <button
                        className="text-[#007FFF] text-sm hover:underline cursor-pointer"
                        onClick={() => setDeleteGroup({ id: group.id, name: group.name })}
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-4 border-t border-gray-200 flex items-center justify-end">
            <div className="flex items-center gap-2">
              {/* 左翻页按钮 */}
              <button 
                disabled={currentPage === 1}
                className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed border"
                style={{ 
                  color: currentPage === 1 ? "#CCCCCC" : "#666666",
                  borderColor: currentPage === 1 ? "#DCDFE6" : "#DCDFE6"
                }}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* 页码按钮 */}
              {Array.from({ length: totalPages }, (_, index) => (
                <button 
                  key={index}
                  className={`w-8 h-8 rounded flex items-center justify-center text-sm transition-all cursor-pointer border-1 ${currentPage === index + 1 ? 'text-[#0089FF] bg-[#FFFFFF]' : 'text-[#666666] hover:text-[#33A1FF]'}`}
                  style={{ 
                    borderColor: currentPage === index + 1 ? "#0089FF" : "#DCDFE6",
                    backgroundColor: currentPage === index + 1 ? "#FFFFFF" : "transparent"
                  }}
                  onClick={() => setCurrentPage(index + 1)}
                >
                  {index + 1}
                </button>
              ))}

              {/* 右翻页按钮 */}
              <button 
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors border"
                style={{ 
                  color: currentPage === totalPages ? "#CCCCCC" : "#666666",
                  borderColor: currentPage === totalPages ? "#DCDFE6" : "#DCDFE6"
                }}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>
        </div>

        {/* 底空白区域 */}

      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteGroup !== null} onOpenChange={() => setDeleteGroup(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2" style={{ fontSize: '16px' }}>
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              删除{deleteGroup?.name}考勤组
            </AlertDialogTitle>
            <AlertDialogDescription className="sr-only">
              确认是否删除该考勤组
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteGroup(null)}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteGroup) {
                  // 删除考勤组
                  setAttendanceGroups(attendanceGroups.filter(g => g.id !== deleteGroup.id));
                  // 关闭弹窗
                  setDeleteGroup(null);
                }
              }}
              className="bg-[#1890FF] hover:bg-[#0189FF]"
            >
              确定
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Version Upgrade Modal */}
      <VersionUpgradeModal
        isOpen={showVersionUpgradeModal}
        onClose={() => setShowVersionUpgradeModal(false)}
        title="导出考勤组 升级版本即可使用"
        description="支持导出考勤组，进行考勤组规则备份和校验"
      />
    </div>
  );
}

// Version Upgrade Modal Component
interface VersionUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

interface FeatureItem {
  name: string;
  advanced: boolean | 'dash'; // true=支持, false=不支持, 'dash'=横线
  flagship: boolean | 'dash';
}

interface FeatureCategory {
  title: string;
  features: FeatureItem[];
}

function VersionUpgradeModal({ 
  isOpen, 
  onClose, 
  title = "导出考勤组 升级版本即可使用",
  description = "支持导出考勤组，进行考勤组规则备份和校验"
}: VersionUpgradeModalProps) {
  const [contactTime, setContactTime] = useState('工作时间（9点-18点）联系');

  if (!isOpen) return null;

  const featureCategories: FeatureCategory[] = [
    {
      title: '基础设置',
      features: [
        { name: '工作日历', advanced: true, flagship: true },
        { name: '工时制度', advanced: true, flagship: true },
        { name: '假勤审批', advanced: true, flagship: true },
      ]
    },
    {
      title: '考勤组、班次管理',
      features: [
        { name: '考勤人员', advanced: true, flagship: true },
        { name: '考勤人员自定义筛选', advanced: 'dash', flagship: true },
        { name: '考勤时间', advanced: true, flagship: true },
        { name: '考勤方式', advanced: true, flagship: true },
        { name: '关联规则', advanced: true, flagship: true },
        { name: '复制考勤组、班次', advanced: 'dash', flagship: true },
        { name: '导出考勤组、班次', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '排班管理',
      features: [
        { name: '按人排班', advanced: true, flagship: true },
        { name: '按周期排班', advanced: true, flagship: true },
        { name: '按班组，班次排班', advanced: true, flagship: true },
        { name: '划线排班', advanced: true, flagship: true },
        { name: '排班管控', advanced: true, flagship: true },
        { name: '排班合规', advanced: true, flagship: true },
        { name: '排班提醒', advanced: true, flagship: true },
        { name: '排班分析', advanced: true, flagship: true },
        { name: '员工调度', advanced: true, flagship: true },
      ]
    },
    {
      title: '打卡管理',
      features: [
        { name: '考勤机打卡', advanced: true, flagship: true },
        { name: '手机打卡', advanced: true, flagship: true },
        { name: '三方数据同步', advanced: 'dash', flagship: true },
        { name: '多时区打卡', advanced: 'dash', flagship: true },
        { name: '签到数据同步考勤', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '补卡管理',
      features: [
        { name: '补卡次数', advanced: true, flagship: true },
        { name: '补卡类型', advanced: true, flagship: true },
        { name: '补卡时限', advanced: true, flagship: true },
      ]
    },
    {
      title: '加班管理',
      features: [
        { name: '工作日加班', advanced: true, flagship: true },
        { name: '休息日加班', advanced: true, flagship: true },
        { name: '节假日加班', advanced: true, flagship: true },
        { name: '加班时长分割', advanced: true, flagship: true },
        { name: '加班时长包含排班', advanced: true, flagship: true },
        { name: '班次内加班', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '假期管理',
      features: [
        { name: '手动发假', advanced: true, flagship: true },
        { name: '定期发假', advanced: true, flagship: true },
        { name: '加班转调休', advanced: true, flagship: true },
        { name: '根据城市匹配额度', advanced: true, flagship: true },
        { name: '根据性别自动发假', advanced: true, flagship: true },
        { name: '假期过期转加班费', advanced: true, flagship: true },
        { name: '假期预支', advanced: true, flagship: true },
        { name: '批量请假', advanced: true, flagship: true },
        { name: '假期使用统计', advanced: true, flagship: true },
      ]
    },
    {
      title: '考勤统计',
      features: [
        { name: '按日/周/月查看团队统计', advanced: true, flagship: true },
        { name: '自定义团队统计', advanced: 'dash', flagship: true },
        { name: '按日/周/月查看员工统计', advanced: true, flagship: true },
        { name: '自定义员工统计', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '考勤报表',
      features: [
        { name: '打卡原始记录', advanced: true, flagship: true },
        { name: '汇总统计报表', advanced: true, flagship: true },
        { name: '年度报表', advanced: 'dash', flagship: true },
        { name: '考勤封帐', advanced: 'dash', flagship: true },
        { name: '报表自定义', advanced: 'dash', flagship: true },
      ]
    },
    {
      title: '考勤定制',
      features: [
        { name: '考勤页面定制', advanced: 'dash', flagship: true },
        { name: '考勤规则定制', advanced: 'dash', flagship: true },
      ]
    },
  ];

  const renderIcon = (value: boolean | 'dash') => {
    if (value === true) {
      return <Check className="w-4.5 h-4.5 text-gray-900" />;
    } else if (value === 'dash') {
      return <Minus className="w-4.5 h-4.5 text-gray-300" />;
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩层 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      
      {/* 弹窗内容 */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* 标题 */}
        <div className="px-6 py-4">
          <h2 className="text-lg text-gray-900 text-[16px] font-bold">{title}</h2>
        </div>

        {/* 内容区域 - 可滚动 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 描述 */}
          <p className="text-sm text-gray-600 mb-4">{description}</p>

          {/* 功能图片 */}
          <div className="mb-6 bg-gray-100 rounded-lg overflow-hidden">
            <img 
              src={exportFeatureImg}
              alt="功能展示"
              className="w-full h-auto"
            />
          </div>

          {/* 版本对比标题 */}
          <h3 className="text-base text-gray-900 mb-4">各版本功能对比</h3>

          {/* 功能对比表格 */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* 表头 */}
            <div className="grid grid-cols-3 bg-gray-50">
              <div className="px-4 py-3 border-r border-gray-200">
                <span className="text-sm text-gray-700">功能</span>
              </div>
              <div className="px-4 py-3 border-r border-gray-200 bg-gradient-to-r from-[#E6F0FF] to-[#B7C6ED] border-2 border-[rgba(0,39,106,0.6)]">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">假勤高级版</span>
                  <span className="ml-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded">当前</span>
                </div>
              </div>
              <div className="px-4 py-3 bg-gradient-to-r from-[#FFF0E8] to-[#F3BAA3]">
                <span className="text-sm text-gray-900">假勤旗舰版</span>
              </div>
            </div>

            {/* 功能列表 */}
            <div>
              {featureCategories.map((category, categoryIndex) => (
                <div key={categoryIndex}>
                  {/* 分类标题行 */}
                  <div className="grid grid-cols-3 bg-gray-50 border-t border-gray-200">
                    <div className="px-4 py-3 border-r border-gray-200">
                      <span className="text-sm text-gray-900">{category.title}</span>
                    </div>
                    <div className="px-4 py-3 border-r border-gray-200 bg-[#E5EEFF]"></div>
                    <div className="px-4 py-3 bg-[rgba(255,213,181,0.25)]"></div>
                  </div>
                  
                  {/* 功能行 */}
                  {category.features.map((feature, featureIndex) => (
                    <div 
                      key={featureIndex}
                      className="grid grid-cols-3 border-t border-gray-200 hover:bg-gray-50"
                    >
                      <div className="px-4 py-3 border-r border-gray-200">
                        <span className="text-sm text-gray-700">{feature.name}</span>
                      </div>
                      <div className="px-4 py-3 border-r border-gray-200 bg-[#E5EEFF] flex items-center">
                        {renderIcon(feature.advanced)}
                      </div>
                      <div className="px-4 py-3 bg-[rgba(255,213,181,0.25)] flex items-center">
                        {renderIcon(feature.flagship)}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col gap-3">
            {/* 上方：专家电话服务 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">专家电话服务</span>
              <select
                value={contactTime}
                onChange={(e) => setContactTime(e.target.value)}
                className="px-3 py-2 rounded text-sm focus:outline-none"
              >
                <option value="工作时间（9点-18点）联系">工作时间（9点-18点）联系</option>
                <option value="非工作时间联系">非工作时间联系</option>
              </select>
            </div>

            {/* 下方：声明和按钮组 */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500 text-[14px]">
                阅读<span className="text-blue-600 cursor-pointer hover:underline">个人信息保护法律声明</span>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 text-sm">
                  立即升级
                </button>
                <button className="px-6 py-2 bg-[rgb(255,214,183)] text-[rgb(0,0,0)] rounded hover:bg-blue-700 text-sm">
                  同意声明并咨询
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}