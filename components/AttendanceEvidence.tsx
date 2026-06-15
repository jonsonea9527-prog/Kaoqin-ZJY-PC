import { Search } from 'lucide-react';
import React, { useState } from 'react';
import { DepartmentSelector, SelectedDepartment } from './schedule-enhanced/shared/DepartmentSelector';
import { AttendanceEvidenceDetail } from './AttendanceEvidenceDetail';
import { Pagination } from './schedule-enhanced/shared/Pagination';

interface AttendanceEvidenceProps {
  onBack: () => void;
}

export function AttendanceEvidence({ onBack }: AttendanceEvidenceProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDepartmentSelector, setShowDepartmentSelector] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<SelectedDepartment[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<{ name: string; avatar: string; department: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 员工数据
  const employees = [
    { name: '刘欣欣', department: '运营管理部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1602417554779-037b73374e01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '董绍硕', department: '开发部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1605504836193-e77d3d9ede8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '张悦玮', department: '人力资源中心、融资部、全国营销中心、平台管理中...', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1667035533110-7964092f44a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '平亚门(企...', department: '产品部', count: 2, days: 179, avatar: 'https://images.unsplash.com/photo-1603252112050-5ee77b4b4fde?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '余莹', department: '招聘管理部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1552888836-acc121da4b59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '王越芳', department: '测试部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1758600587839-56ba05596c69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '韦小宝', department: '开发部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1603954698693-b0bcbceb5ad0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '梁康', department: '董事长', count: 1, days: 1259, avatar: 'https://images.unsplash.com/photo-1758600432264-b8d2a0fd7d83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '梁平平', department: '收支结算部', count: 13, days: 1705, avatar: 'https://images.unsplash.com/photo-1760341682516-361863ada733?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '周巍巍', department: '财务管理中心', count: 13, days: 1707, avatar: 'https://images.unsplash.com/photo-1765291478404-164e11c5c9a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '窦飘飘', department: '运营事业部、总裁', count: 13, days: 1708, avatar: 'https://images.unsplash.com/photo-1602417554779-037b73374e01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '李琴', department: '招聘管理', count: 1, days: 102, avatar: 'https://images.unsplash.com/photo-1552888836-acc121da4b59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '候龙龙', department: '开发部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1605504836193-e77d3d9ede8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '吴佩琪(测...', department: '东区三部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1667035533110-7964092f44a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '刘露露', department: '人力资源中心、总裁办、行政管理中心', count: 13, days: 1711, avatar: 'https://images.unsplash.com/photo-1758600587839-56ba05596c69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '蒋广登', department: '测试部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1603252112050-5ee77b4b4fde?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '孙苑馨', department: '产品部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1760341682516-361863ada733?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
    { name: '英俊', department: '测试部', count: 0, days: 0, avatar: 'https://images.unsplash.com/photo-1765291478404-164e11c5c9a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=100' },
  ];

  // 搜索过滤
  const filteredEmployees = employees.filter(emp => {
    const matchSearch = !searchTerm || emp.name.includes(searchTerm) || emp.department.includes(searchTerm);
    const matchDept = selectedDepartments.length === 0 || selectedDepartments.some(d => emp.department.includes(d.name));
    return matchSearch && matchDept;
  });

  // 分页
  const totalRecords = filteredEmployees.length;
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // 如果选中了员工，显示详情页
  if (selectedEmployee) {
    return (
      <AttendanceEvidenceDetail
        employeeName={selectedEmployee.name}
        employeeAvatar={selectedEmployee.avatar}
        employeeDepartment={selectedEmployee.department}
        onBack={() => setSelectedEmployee(null)}
        onBackToMain={onBack}
      />
    );
  }

  return (
    <div style={{ minWidth: '820px' }} className="h-full flex flex-col bg-white">
      {/* 页面标题栏 - 页面标准一规范：高度48px，主标题"考勤确认" */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤确认</h1>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto bg-white">
        {/* 面包屑导航 - 与"创建考勤确认"页面样式一致 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <span
              style={{ color: '#333', cursor: 'pointer' }}
              onClick={onBack}
            >
              考勤确认
            </span>
            <span style={{ color: '#d9d9d9' }}>{'>'}</span>
            <span style={{ color: '#333' }}>考勤存证</span>
          </div>
        </div>

        {/* 筛选栏 - 页面标准一规范：距标题栏20px，左右24px，高度32px */}
        <div style={{ paddingLeft: '24px', paddingRight: '24px', paddingTop: '20px' }}>
          <div className="flex items-center justify-between h-[32px]">
            {/* 左侧：搜索框 + 选择部门 */}
            <div className="flex items-center gap-3">
              {/* 搜索框 - 页面标准一规范 */}
              <div className="flex items-center px-3 border border-gray-300 rounded h-[32px]"
                   style={{ borderRadius: '5px', width: '220px' }}>
                <input
                  type="text"
                  placeholder="搜索姓名"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="flex-1 outline-none"
                  style={{ fontSize: '14px', color: '#333333' }}
                />
                <Search className="w-4 h-4 text-gray-400" />
              </div>

              {/* 选择部门按钮 - 页面标准一次按钮规范 */}
              <button
                className="text-gray-700 rounded flex items-center justify-center h-[32px] bg-white border border-gray-300 hover:border-[#0089FF] hover:text-[#0089FF]"
                style={{ borderRadius: '5px', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s', width: '88px' }}
                onClick={() => setShowDepartmentSelector(true)}
              >
                选择部门
              </button>
            </div>
          </div>

          {/* 筛选结果展示 */}
          {selectedDepartments.length > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '12px',
              fontSize: '14px'
            }}>
              <span style={{ color: '#333' }}>
                共筛选出<span style={{ color: '#0089FF' }}>{filteredEmployees.length}</span>人
              </span>
              {selectedDepartments.map((dept) => (
                <div
                  key={dept.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    backgroundColor: '#F5F5F5',
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#333'
                  }}
                >
                  <span>部门</span>
                  <span>{dept.name}</span>
                  <span
                    style={{
                      cursor: 'pointer',
                      color: '#999',
                      marginLeft: '4px'
                    }}
                    onClick={() => {
                      setSelectedDepartments(selectedDepartments.filter(d => d.id !== dept.id));
                      setCurrentPage(1);
                    }}
                  >
                    ×
                  </span>
                </div>
              ))}
              <span
                className="hover:opacity-80"
                style={{
                  color: '#0089FF',
                  cursor: 'pointer',
                  transition: 'opacity 0.2s'
                }}
                onClick={() => {
                  setSelectedDepartments([]);
                  setCurrentPage(1);
                }}
              >
                重置
              </span>
            </div>
          )}

          {/* 表格区域 - 页面标准一规范：距筛选栏13px */}
          <div style={{ paddingTop: '13px', paddingBottom: '24px' }}>
            <div className="bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse" style={{ border: '1px solid #e5e5e5', tableLayout: 'fixed' }}>
                  {/* 表头 - 页面标准一规范：背景#F8F8F9，文字黑色加粗 12px */}
                  <thead style={{ backgroundColor: '#F8F8F9' }}>
                    <tr>
                      <th className="text-left"
                          style={{ fontSize: '12px', color: '#333333', fontWeight: 'bold', width: '20%', height: '32px', padding: '0 12px', borderRight: '1px solid #e5e5e5', borderBottom: '1px solid #e5e5e5' }}>
                        姓名
                      </th>
                      <th className="text-left"
                          style={{ fontSize: '12px', color: '#333333', fontWeight: 'bold', width: '20%', height: '32px', padding: '0 12px', borderRight: '1px solid #e5e5e5', borderBottom: '1px solid #e5e5e5' }}>
                        部门
                      </th>
                      <th className="text-left"
                          style={{ fontSize: '12px', color: '#333333', fontWeight: 'bold', width: '20%', height: '32px', padding: '0 12px', borderRight: '1px solid #e5e5e5', borderBottom: '1px solid #e5e5e5' }}>
                        存证数量
                      </th>
                      <th className="text-left"
                          style={{ fontSize: '12px', color: '#333333', fontWeight: 'bold', width: '20%', height: '32px', padding: '0 12px', borderRight: '1px solid #e5e5e5', borderBottom: '1px solid #e5e5e5' }}>
                        存证天数
                      </th>
                      <th className="text-center"
                          style={{ fontSize: '12px', color: '#333333', fontWeight: 'bold', width: '20%', height: '32px', padding: '0 12px', borderBottom: '1px solid #e5e5e5' }}>
                        操作
                      </th>
                    </tr>
                  </thead>
                  {/* 表格内容 - 页面标准一规范：行高32px，文字12px */}
                  <tbody className="bg-white">
                    {paginatedEmployees.map((employee, index) => (
                      <tr key={`${employee.name}-${index}`} className="hover:bg-gray-50" style={{ borderBottom: '1px solid #e5e5e5' }}>
                        <td style={{ height: '32px', padding: '0 12px', fontSize: '12px', color: '#333', borderRight: '1px solid #e5e5e5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <img
                              src={employee.avatar}
                              alt={employee.name}
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '2px',
                                objectFit: 'cover',
                                marginRight: '6px',
                                flexShrink: 0
                              }}
                            />
                            <span style={{ fontSize: '12px', color: '#333' }}>{employee.name}</span>
                          </div>
                        </td>
                        <td style={{ height: '32px', padding: '0 12px', fontSize: '12px', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderRight: '1px solid #e5e5e5' }}>
                          {employee.department}
                        </td>
                        <td style={{ height: '32px', padding: '0 12px', fontSize: '12px', color: '#333', borderRight: '1px solid #e5e5e5' }}>
                          {employee.count}
                        </td>
                        <td style={{ height: '32px', padding: '0 12px', fontSize: '12px', color: '#333', borderRight: '1px solid #e5e5e5' }}>
                          {employee.days}
                        </td>
                        <td style={{ height: '32px', padding: '0 12px', textAlign: 'center' }}>
                          <button
                            className="hover:underline"
                            style={{ background: 'none', border: 'none', color: '#0089FF', cursor: 'pointer', fontSize: '12px' }}
                            onClick={() => setSelectedEmployee({ name: employee.name, avatar: employee.avatar, department: employee.department })}
                          >
                            查看考勤存证
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页器 - 页面标准一规范 */}
              <div className="border-t border-gray-200">
                <Pagination
                  totalRecords={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 部门选择器 */}
      <DepartmentSelector
        isOpen={showDepartmentSelector}
        onClose={() => setShowDepartmentSelector(false)}
        onConfirm={(departments) => {
          setSelectedDepartments(departments);
          setShowDepartmentSelector(false);
          setCurrentPage(1);
        }}
      />
    </div>
  );
}