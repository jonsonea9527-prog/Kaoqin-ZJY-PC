import { ArrowLeft, Search, Upload, Download, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from './shared/Pagination';
import { toast } from 'sonner@2.0.3';
import { SchedulePersonSelector, SelectedItem } from './shared/SchedulePersonSelector';

interface DispatchSettingsProps {
  onBack: () => void;
}

// 考勤机数据类型
interface AttendanceMachine {
  id: number;
  name: string;
  model: string;
  scope: string;
  selected: boolean;
}

export function DispatchSettings({ onBack }: DispatchSettingsProps) {
  const [activeTab, setActiveTab] = useState<'machine'>('machine');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectAll, setSelectAll] = useState(false);
  const [isSelectDeptModalOpen, setIsSelectDeptModalOpen] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState<number | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // 考勤机模拟数据
  const [attendanceMachines, setAttendanceMachines] = useState<AttendanceMachine[]>([
    { id: 1492804736, name: '得尔夫科技集团有限公司_09553', model: 'M1S', scope: '东区一部', selected: false },
    { id: 2058942837, name: '得尔夫技集团有限公司_03579', model: 'M2', scope: '', selected: false },
  ]);

  const totalRecords = attendanceMachines.length;

  const tabItems = [
    { key: 'machine' as const, label: '考勤机设置' },
  ];

  // 处理全选
  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setAttendanceMachines(attendanceMachines.map(m => ({ ...m, selected: newSelectAll })));
  };

  // 处理单选
  const handleSelectOne = (id: number) => {
    const newMachines = attendanceMachines.map(m => 
      m.id === id ? { ...m, selected: !m.selected } : m
    );
    setAttendanceMachines(newMachines);
    setSelectAll(newMachines.every(m => m.selected));
  };

  // 处理绑定部门按钮点击
  const handleBindDepartment = () => {
    const selectedMachines = attendanceMachines.filter(m => m.selected);
    if (selectedMachines.length === 0) {
      toast('请选择需要关联的考勤机', {
        icon: <AlertCircle className="w-4 h-4" style={{ color: '#FAAD14' }} />,
        style: {
          width: '210px',
          height: '41px',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          gap: '8px',
          fontSize: '14px',
        },
      });
      return;
    }
    setEditingMachineId(null); // 清空编辑ID，表示是批量绑定
    setIsSelectDeptModalOpen(true);
  };

  // 处理编辑按钮点击
  const handleEdit = (machineId: number) => {
    setEditingMachineId(machineId);
    setIsSelectDeptModalOpen(true);
  };

  // 处理考勤机设置按钮点击
  const handleMachineSettings = () => {
    setIsSettingsModalOpen(true);
  };

  // 处理Excel导出
  const handleExcelExport = () => {
    // 创建模拟的Excel数据
    const csvContent = '\uFEFF' + '考勤机名称,考勤机型号,适用范围\n' + 
      attendanceMachines.map(m => `${m.name},${m.model},${m.scope || '-'}`).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `考勤机设置_${new Date().toLocaleDateString('zh-CN')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 处理Excel导入
  const handleExcelImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx,.xls';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        toast.success(`已选择文件: ${file.name}`);
        // 这里可以添加文件解析逻辑
      }
    };
    input.click();
  };

  // 处理部门选择确认
  const handleDepartmentConfirm = (selectedItems: SelectedItem[]) => {
    // 将选中的部门名称组合成字符串
    const scopeText = selectedItems.map(item => item.name).join('、');
    
    // 如果是编辑模式，只更新特定的考勤机
    if (editingMachineId !== null) {
      const updatedMachines = attendanceMachines.map(m => {
        if (m.id === editingMachineId) {
          return { ...m, scope: scopeText };
        }
        return m;
      });
      setAttendanceMachines(updatedMachines);
    } else {
      // 批量绑定模式：更新被选中的考勤机的适用范围
      const updatedMachines = attendanceMachines.map(m => {
        if (m.selected) {
          return { ...m, scope: scopeText, selected: false };
        }
        return m;
      });
      setAttendanceMachines(updatedMachines);
      setSelectAll(false);
    }
    
    setIsSelectDeptModalOpen(false);
    setEditingMachineId(null);
  };

  // 获取当前编辑考勤机的已选部门
  const getInitialSelectedDepts = (): SelectedItem[] => {
    if (editingMachineId === null) return [];
    
    const machine = attendanceMachines.find(m => m.id === editingMachineId);
    if (!machine || !machine.scope) return [];
    
    // 将已保存的部门名称转换为 SelectedItem 数组
    const deptNames = machine.scope.split('、');
    return deptNames.map((name, index) => ({
      id: `dept-${index}`,
      name: name,
      type: 'department' as const
    }));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 【模块A】页面标题栏 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0 h-[48px]" style={{ paddingLeft: '24px', paddingRight: '24px' }}>
        <button onClick={onBack} className="p-1 rounded cursor-pointer" style={{ marginRight: '4px' }}>
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>调度设置</h1>
      </div>

      {/* Tab导航 */}
      <div className="bg-white border-b border-gray-200 flex flex-shrink-0" style={{ height: '49px', paddingRight: '24px' }}>
        {tabItems.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-sm relative ${
              activeTab === tab.key ? 'font-bold' : 'text-gray-600 hover:text-gray-800'
            }`}
            style={{ 
              paddingLeft: '16px',
              paddingRight: '16px',
              paddingTop: '12px', 
              paddingBottom: '12px',
              color: activeTab === tab.key ? '#0089FF' : undefined
            }}
          >
            {tab.label}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
            )}
          </button>
        ))}
      </div>

      {/* 【模块B】可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            
            {/* 【模块C】筛选条件和操作按钮 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex items-center justify-between">
                {/* 左侧按钮 */}
                <div className="flex items-center gap-3">
                  <button className="px-4 py-1.5 text-white text-sm rounded" style={{ backgroundColor: '#0089FF', borderRadius: '5px' }} onClick={handleBindDepartment}>
                    绑定部门
                  </button>
                  <button className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-[#F5F6F6]" style={{ borderRadius: '5px' }} onClick={handleMachineSettings}>
                    考勤机设置
                  </button>
                </div>

                {/* 右侧按钮和搜索 */}
                <div className="flex items-center gap-3">
                  <button 
                    className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-[#F5F6F6]" 
                    style={{ borderRadius: '5px' }}
                    onClick={handleExcelExport}
                  >
                    Excel导出
                  </button>
                  <button 
                    className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-[#F5F6F6]" 
                    style={{ borderRadius: '5px' }}
                    onClick={handleExcelImport}
                  >
                    Excel导入
                  </button>
                  <div className="flex items-center px-3 py-1.5 border border-gray-300 rounded" style={{ borderRadius: '5px', width: '240px' }}>
                    <input
                      type="text"
                      placeholder="请输入关键字"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="flex-1 text-sm outline-none"
                    />
                    <Search className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* 警告提示 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="rounded px-4 py-2 flex items-start gap-3" style={{ borderRadius: '5px', backgroundColor: '#FFFBE6' }}>
                <svg className="flex-shrink-0" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="20" height="20" style={{ marginTop: '2px' }}>
                  <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666667v341.333333a42.666667 42.666667 0 0 0 85.333334 0V298.666667a42.666667 42.666667 0 0 0-42.666667-42.666667z m0 554.666667a42.666667 42.666667 0 1 0 0-85.333334 42.666667 42.666667 0 0 0 0 85.333334z" fill="#FAAD14" />
                </svg>
                <span className="text-sm text-[rgb(0,0,0)]">
                  临时调度支援考勤机打卡时，需将考勤机跟部门进行绑定，调度到支援部门后才能在对应考机上进行考勤打卡
                </span>
              </div>
            </div>

            {/* 【模块D】表格区域 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div className="border-b border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box' }}>
                <table className="border-collapse" style={{ width: '100%', minWidth: 'auto', tableLayout: 'fixed' }}>
                  {/* 列宽定义 */}
                  <colgroup>
                    <col style={{ width: '60px' }} />
                    <col style={{ width: '35%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '40%' }} />
                    <col style={{ width: '120px' }} />
                  </colgroup>
                  
                  <thead style={{ backgroundColor: '#F6F6F6' }}>
                    <tr className="border-b border-gray-200">
                      <th 
                        className="px-4 text-center text-sm whitespace-nowrap font-normal border-r border-gray-200" 
                        style={{ 
                          height: '50px', 
                          color: '#707273', 
                          backgroundColor: '#F6F6F6' 
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                          className="w-4 h-4 cursor-pointer custom-checkbox"
                        />
                      </th>
                      <th 
                        className="px-4 text-left text-sm whitespace-nowrap font-normal border-r border-gray-200" 
                        style={{ 
                          height: '50px', 
                          color: '#707273', 
                          backgroundColor: '#F6F6F6' 
                        }}
                      >
                        考勤机名称
                      </th>
                      <th 
                        className="px-4 text-left text-sm whitespace-nowrap font-normal border-r border-gray-200" 
                        style={{ 
                          height: '50px', 
                          color: '#707273', 
                          backgroundColor: '#F6F6F6' 
                        }}
                      >
                        考勤机型号
                      </th>
                      <th 
                        className="px-4 text-left text-sm whitespace-nowrap font-normal border-r border-gray-200" 
                        style={{ 
                          height: '50px', 
                          color: '#707273', 
                          backgroundColor: '#F6F6F6' 
                        }}
                      >
                        适用范围
                      </th>
                      <th 
                        className="px-4 text-center text-sm whitespace-nowrap font-normal" 
                        style={{ 
                          height: '50px', 
                          color: '#707273', 
                          backgroundColor: '#F6F6F6' 
                        }}
                      >
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceMachines.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((machine) => (
                      <tr key={machine.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td 
                          className="px-4 py-3 text-center text-sm text-gray-700 border-r border-gray-100"
                        >
                          <input
                            type="checkbox"
                            checked={machine.selected}
                            onChange={() => handleSelectOne(machine.id)}
                            className="w-4 h-4 cursor-pointer custom-checkbox"
                          />
                        </td>
                        <td 
                          className="px-4 py-3 text-left text-sm text-gray-700 border-r border-gray-100"
                        >
                          {machine.name}
                        </td>
                        <td 
                          className="px-4 py-3 text-left text-sm text-gray-700 border-r border-gray-100"
                        >
                          {machine.model}
                        </td>
                        <td 
                          className="px-4 py-3 text-left text-sm text-gray-700 border-r border-gray-100"
                        >
                          <div className="truncate" title={machine.scope || '-'}>
                            {machine.scope || '-'}
                          </div>
                        </td>
                        <td 
                          className="px-4 py-3 text-center text-sm text-gray-700"
                        >
                          <button className="text-blue-600 text-sm hover:underline" onClick={() => handleEdit(machine.id)}>编辑</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 【模块E】分页器区域 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div>
                <Pagination
                  totalRecords={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 选择部门弹窗 */}
      <SchedulePersonSelector
        isOpen={isSelectDeptModalOpen}
        onClose={() => setIsSelectDeptModalOpen(false)}
        onConfirm={handleDepartmentConfirm}
        title="选择部门"
        showOnlyDepartments={true}
        initialSelectedItems={getInitialSelectedDepts()}
      />

      {/* 考勤机设置提示弹窗 */}
      {isSettingsModalOpen && (
        <div 
          className="fixed inset-0 flex items-start justify-center z-50" 
          style={{ backgroundColor: 'rgba(140, 140, 140, 0.3)', paddingTop: '150px' }}
          onClick={() => setIsSettingsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-xl animate-modal-in"
            style={{ width: '416px', height: '141px', borderRadius: '8px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '32px 32px 24px' }}>
              <div className="flex items-start gap-3 mb-6">
                <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-gray-800" style={{ fontSize: '14px' }}>预计同步时间10分钟，请稍后刷新重试</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="text-white rounded"
                  style={{ backgroundColor: '#1890FF', borderRadius: '5px', width: '74px', height: '32px', fontSize: '14px' }}
                >
                  我知道了
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}