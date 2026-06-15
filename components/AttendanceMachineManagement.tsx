import { ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';

interface AttendanceMachine {
  id: number;
  deviceName: string;
  snCode: string;
  deviceType: string;
  networkStatus: string;
  groupMemberCount: number;
  deviceAdmin: string;
  lastSyncTime: string;
}

export function AttendanceMachineManagement() {
  const [machineStatus, setMachineStatus] = useState('all');
  const [networkStatus, setNetworkStatus] = useState('all');
  const [deviceAdmin, setDeviceAdmin] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // 示例数据 - 实际应该从API获取
  const machines: AttendanceMachine[] = [];

  const handleAddMachine = () => {
    console.log('新增考勤机');
  };

  const handleEdit = (id: number) => {
    console.log('编辑考勤机', id);
  };

  const handleDelete = (id: number) => {
    console.log('删除考勤机', id);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 标题栏 - 48px高度 */}
      <div className="flex items-center px-6 border-b border-gray-200" style={{ height: '48px' }}>
        <h1 className="text-base font-bold" style={{ color: '#333333' }}>
          考勤机管理
        </h1>
      </div>

      {/* 筛选栏 - 距离标题栏20px */}
      <div className="px-6" style={{ paddingTop: '20px' }}>
        <div className="flex items-center gap-3">
          {/* 新增考勤机按钮 */}
          <button
            className="flex items-center justify-center text-white transition-colors"
            style={{
              height: '32px',
              paddingLeft: '15px',
              paddingRight: '15px',
              backgroundColor: '#0089FF',
              borderRadius: '5px',
              fontSize: '14px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#007AD6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0089FF';
            }}
            onClick={handleAddMachine}
          >
            新增考勤机
          </button>
        </div>

        {/* 筛选器和搜索框 - 距离按钮20px */}
        <div className="flex items-center gap-3" style={{ marginTop: '20px' }}>
          {/* 考勤机状态下拉框 */}
          <button
            className="flex items-center justify-center gap-2 border transition-colors"
            style={{
              height: '32px',
              paddingLeft: '12px',
              paddingRight: '12px',
              borderRadius: '5px',
              borderColor: '#d9d9d9',
              backgroundColor: '#FFFFFF',
              fontSize: '14px',
              color: '#666666',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0089FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#d9d9d9';
            }}
          >
            考勤机状态
            <ChevronDown className="w-4 h-4" style={{ color: '#999999' }} />
          </button>

          {/* 网络状态下拉框 */}
          <button
            className="flex items-center justify-center gap-2 border transition-colors"
            style={{
              height: '32px',
              paddingLeft: '12px',
              paddingRight: '12px',
              borderRadius: '5px',
              borderColor: '#d9d9d9',
              backgroundColor: '#FFFFFF',
              fontSize: '14px',
              color: '#666666',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0089FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#d9d9d9';
            }}
          >
            网络状态
            <ChevronDown className="w-4 h-4" style={{ color: '#999999' }} />
          </button>

          {/* 设备管理员下拉框 */}
          <button
            className="flex items-center justify-center gap-2 border transition-colors"
            style={{
              height: '32px',
              paddingLeft: '12px',
              paddingRight: '12px',
              borderRadius: '5px',
              borderColor: '#d9d9d9',
              backgroundColor: '#FFFFFF',
              fontSize: '14px',
              color: '#666666',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0089FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#d9d9d9';
            }}
          >
            设备管理员
            <ChevronDown className="w-4 h-4" style={{ color: '#999999' }} />
          </button>

          {/* 搜索框 */}
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              placeholder="请输入设备名称或设备SN"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="border border-gray-200 focus:outline-none transition-colors flex-1"
              style={{
                height: '32px',
                paddingLeft: '12px',
                paddingRight: '12px',
                borderRadius: '5px',
                fontSize: '14px',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#0089FF';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#d9d9d9';
              }}
            />
            <button
              className="flex items-center justify-center border transition-colors"
              style={{
                height: '32px',
                width: '32px',
                borderRadius: '5px',
                borderColor: '#d9d9d9',
                backgroundColor: '#FFFFFF',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0089FF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#d9d9d9';
              }}
            >
              <Search className="w-4 h-4" style={{ color: '#666666' }} />
            </button>
          </div>
        </div>
      </div>

      {/* 表格 - 距离筛选栏13px */}
      <div className="flex-1 overflow-auto px-6" style={{ marginTop: '13px' }}>
        <table className="w-full">
          {/* 表头 */}
          <thead style={{ backgroundColor: '#F8F8F9' }}>
            <tr>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                设备名称
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                SN 码
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                考勤机类型
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                网络状态
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                考勤组人数
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                设备管理员
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                }}
              >
                最后同步时间
              </th>
              <th
                className="text-left"
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: 'normal',
                  color: '#999999',
                  width: '120px',
                }}
              >
                操作
              </th>
            </tr>
          </thead>

          {/* 表格内容 */}
          <tbody>
            {machines.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '64px 0' }}>
                  <div className="flex flex-col items-center justify-center">
                    {/* 空状态图标 */}
                    <div className="mb-4" style={{ width: '120px', height: '120px' }}>
                      <svg viewBox="0 0 120 120" className="w-full h-full">
                        <circle cx="60" cy="35" r="20" fill="#E5E7EB" />
                        <rect x="45" y="60" width="30" height="35" rx="2" fill="#E5E7EB" />
                        <rect x="35" y="95" width="50" height="3" rx="1.5" fill="#E5E7EB" />
                      </svg>
                    </div>
                    <div style={{ fontSize: '14px', color: '#999999' }}>
                      暂无内容
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              machines.map((machine, index) => (
                <tr
                  key={machine.id}
                  className="hover:bg-gray-50 transition-colors"
                  style={{
                    borderTop: index === 0 ? 'none' : '1px solid #F0F0F0',
                  }}
                >
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#333333',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.deviceName}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.snCode}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.deviceType}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.networkStatus}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.groupMemberCount}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.deviceAdmin}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#666666',
                      verticalAlign: 'middle',
                    }}
                  >
                    {machine.lastSyncTime}
                  </td>
                  <td
                    style={{
                      padding: '16px',
                      fontSize: '14px',
                      verticalAlign: 'middle',
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <button
                        className="hover:underline transition-all"
                        style={{ color: '#0089FF' }}
                        onClick={() => handleEdit(machine.id)}
                      >
                        编辑
                      </button>
                      <button
                        className="hover:underline transition-all"
                        style={{ color: '#0089FF' }}
                        onClick={() => handleDelete(machine.id)}
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 分页器 - 56px高度 */}
      <div
        className="flex items-center justify-between px-6 border-t"
        style={{
          height: '56px',
          borderTopColor: '#E5E5E5',
        }}
      >
        <div style={{ fontSize: '14px', color: '#999999' }}>
          共{machines.length}项
        </div>

        <div className="flex items-center gap-4">
          {/* 每页条数选择器 */}
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              className="border rounded px-2 py-1"
              style={{
                fontSize: '14px',
                color: '#666666',
                borderColor: '#d9d9d9',
                height: '28px',
              }}
            >
              <option value={10}>10 条/页</option>
              <option value={20}>20 条/页</option>
              <option value={50}>50 条/页</option>
            </select>
          </div>

          {/* 页码按钮 */}
          <div className="flex items-center gap-2">
            <button
              className="flex items-center justify-center text-white"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '5px',
                backgroundColor: currentPage === 1 ? '#0089FF' : '#FFFFFF',
                border: currentPage === 1 ? 'none' : '1px solid #d9d9d9',
                color: currentPage === 1 ? '#FFFFFF' : '#666666',
                fontSize: '14px',
              }}
              onClick={() => setCurrentPage(1)}
            >
              1
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
