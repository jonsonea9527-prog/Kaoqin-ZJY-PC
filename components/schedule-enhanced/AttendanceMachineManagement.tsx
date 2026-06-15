import { ArrowLeft, ChevronDown, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ConnectAttendanceMachine } from './ConnectAttendanceMachine';

interface AttendanceMachineManagementProps {
  onBack: () => void;
}

interface MachineRecord {
  id: number;
  deviceName: string;
  snCode: string;
  machineType: string;
  networkStatus: string;
  attendanceGroupCount: number;
  deviceAdmin: string;
  lastModifiedTime: string;
}

export function AttendanceMachineManagement({ onBack }: AttendanceMachineManagementProps) {
  const [showConnectPage, setShowConnectPage] = useState(false);
  const [machineType, setMachineType] = useState('dingtalk');
  const [networkStatus, setNetworkStatus] = useState('');
  const [deviceAdmin, setDeviceAdmin] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 模拟数据（当前为空）
  const machineRecords: MachineRecord[] = [];

  // 分页计算
  const totalRecords = machineRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const paginatedRecords = machineRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleAddMachine = () => {
    setShowConnectPage(true);
  };

  const handleBackToList = () => {
    setShowConnectPage(false);
  };

  // 如果显示连接页面，则渲染连接考勤机组件
  if (showConnectPage) {
    return <ConnectAttendanceMachine onBack={handleBackToList} />;
  }

  const handleSearch = () => {
    console.log('搜索:', searchKeyword);
  };

  const handleClearSearch = () => {
    setSearchKeyword('');
  };

  const handleEdit = (id: number) => {
    console.log('编辑:', id);
  };

  const handleDelete = (id: number) => {
    console.log('删除:', id);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col h-full bg-white" style={{ minWidth: '1200px' }}>
      {/* 标题栏 - 页面标准一：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤机管理</h1>
      </div>

      {/* 主内容区 - padding 20px */}
      <div className="flex-1 overflow-auto" style={{ padding: '20px' }}>
        {/* 筛选条件区域 - 距离标题栏20px */}
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          {/* 左侧：新增按钮 - 高度32px，圆角5px */}
          <button
            onClick={handleAddMachine}
            className="add-machine-btn"
            style={{
              height: '32px',
              padding: '0 16px',
              backgroundColor: '#0089FF',
              color: '#fff',
              borderRadius: '5px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'background-color 0.2s'
            }}
          >
            新增考勤机
          </button>

          {/* 右侧：筛选条件 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* 考勤机类型 - 宽度调整为170px以完整显示文案 */}
            <div style={{ position: 'relative', width: '170px' }}>
              <select
                value={machineType}
                onChange={(e) => setMachineType(e.target.value)}
                className="filter-select"
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '0 32px 0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  color: '#333333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  appearance: 'none',
                  outline: 'none'
                }}
              >
                <option value="dingtalk">钉钉智能考勤机</option>
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#8C8C8C', pointerEvents: 'none' }} />
            </div>

            {/* 网络状态 */}
            <div style={{ position: 'relative', width: '140px' }}>
              <select
                value={networkStatus}
                onChange={(e) => setNetworkStatus(e.target.value)}
                className="filter-select"
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '0 32px 0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  color: '#333333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  appearance: 'none',
                  outline: 'none'
                }}
              >
                <option value="">网络状态</option>
                <option value="online">在线</option>
                <option value="offline">离线</option>
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#8C8C8C', pointerEvents: 'none' }} />
            </div>

            {/* 设备管理员 */}
            <div style={{ position: 'relative', width: '140px' }}>
              <select
                value={deviceAdmin}
                onChange={(e) => setDeviceAdmin(e.target.value)}
                className="filter-select"
                style={{
                  width: '100%',
                  height: '32px',
                  padding: '0 32px 0 12px',
                  border: '1px solid #D9D9D9',
                  borderRadius: '5px',
                  fontSize: '14px',
                  color: '#333333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  appearance: 'none',
                  outline: 'none'
                }}
              >
                <option value="">设备管理员</option>
                <option value="admin1">管理员1</option>
                <option value="admin2">管理员2</option>
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#8C8C8C', pointerEvents: 'none' }} />
            </div>

            {/* 搜索框 - 高度32px */}
            <div style={{ display: 'flex', alignItems: 'center', width: '280px', height: '32px', border: '1px solid #D9D9D9', borderRadius: '5px', overflow: 'hidden', backgroundColor: '#fff' }}>
              <input
                type="text"
                placeholder="请输入设备名称或SN码"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="search-input"
                style={{
                  flex: 1,
                  height: '100%',
                  padding: '0 12px',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  color: '#333333',
                  backgroundColor: 'transparent'
                }}
              />
              {searchKeyword && (
                <button
                  onClick={handleClearSearch}
                  style={{
                    padding: '0 8px',
                    height: '100%',
                    border: 'none',
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    color: '#999999'
                  }}
                >
                  <X size={16} />
                </button>
              )}
              <button
                onClick={handleSearch}
                className="search-btn"
                style={{
                  height: '100%',
                  padding: '0 12px',
                  borderLeft: '1px solid #D9D9D9',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#666666'
                }}
              >
                <Search size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* 表格区域 - 去掉左右边框，只保留上下边框 */}
        <div style={{ borderTop: '1px solid #E8E8E8', borderBottom: '1px solid #E8E8E8', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: '1200px', borderCollapse: 'collapse' }}>
              {/* 表头 - 背景色#F8F8F9，高度48px，文字灰色#86909C */}
              <thead>
                <tr style={{ backgroundColor: '#F8F8F9', height: '48px' }}>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '200px',
                    position: 'sticky',
                    left: 0,
                    zIndex: 10,
                    backgroundColor: '#F8F8F9'
                  }}>
                    设备名称
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '260px'
                  }}>
                    SN 码
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '180px'
                  }}>
                    考勤机类型
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '180px'
                  }}>
                    网络状态
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '180px'
                  }}>
                    考勤组人数
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '180px'
                  }}>
                    设备管理员
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'left',
                    borderBottom: '1px solid #E8E8E8',
                    width: '180px'
                  }}>
                    最后修改时间
                  </th>
                  <th style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#86909C',
                    textAlign: 'center',
                    borderBottom: '1px solid #E8E8E8',
                    width: '104px',
                    position: 'sticky',
                    right: 0,
                    zIndex: 10,
                    backgroundColor: '#F8F8F9'
                  }}>
                    操作
                  </th>
                </tr>
              </thead>

              {/* 表体 - 行高52px */}
              <tbody>
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: '64px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <img
                          src="https://img.alicdn.com/imgextra/i4/O1CN019V5Laa1JL54vlyQ2F_!!6000000001011-2-tps-360-360.png"
                          alt="暂无内容"
                          style={{ width: '128px', height: '128px', marginBottom: '16px', opacity: 0.6 }}
                        />
                        <div style={{ fontSize: '14px', color: '#BFBFBF' }}>暂无内容</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map((record, index) => (
                    <tr
                      key={record.id}
                      className="table-row-hover"
                      style={{
                        borderBottom: index === paginatedRecords.length - 1 ? 'none' : '1px solid #E8E8E8',
                        height: '52px'
                      }}
                    >
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle',
                        position: 'sticky',
                        left: 0,
                        backgroundColor: '#fff',
                        zIndex: 5
                      }}>
                        {record.deviceName}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.snCode}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.machineType}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.networkStatus}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.attendanceGroupCount}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.deviceAdmin}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        color: '#333333',
                        verticalAlign: 'middle'
                      }}>
                        {record.lastModifiedTime}
                      </td>
                      <td style={{
                        padding: '0 16px',
                        fontSize: '14px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        position: 'sticky',
                        right: 0,
                        backgroundColor: '#fff',
                        zIndex: 5
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
                          <a
                            onClick={() => handleEdit(record.id)}
                            className="table-link"
                            style={{
                              color: '#0089FF',
                              cursor: 'pointer',
                              textDecoration: 'none',
                              fontSize: '14px'
                            }}
                          >
                            编辑
                          </a>
                          <a
                            onClick={() => handleDelete(record.id)}
                            className="table-link"
                            style={{
                              color: '#0089FF',
                              cursor: 'pointer',
                              textDecoration: 'none',
                              fontSize: '14px'
                            }}
                          >
                            删除
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 分页栏 - 标准分页器 */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '32px' }}>
          {/* 左侧：共多少项 */}
          <span style={{ fontSize: '14px', color: '#666666' }}>
            共 {totalRecords} 项
          </span>

          {/* 右侧：页码控件 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* 上一页按钮 */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="pagination-btn"
              style={{
                width: '32px',
                height: '32px',
                border: '1px solid #DCDFE6',
                borderRadius: '4px',
                backgroundColor: '#fff',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: currentPage === 1 ? '#CCCCCC' : '#666666'
              }}
            >
              <ChevronLeft size={16} />
            </button>

            {/* 页码数字 */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className="pagination-btn"
                style={{
                  width: '32px',
                  height: '32px',
                  border: currentPage === page ? '1px solid #0089FF' : '1px solid #DCDFE6',
                  borderRadius: '4px',
                  backgroundColor: currentPage === page ? '#0089FF' : '#fff',
                  color: currentPage === page ? '#FFFFFF' : '#666666',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: currentPage === page ? 500 : 400
                }}
              >
                {page}
              </button>
            ))}

            {/* 下一页按钮 */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="pagination-btn"
              style={{
                width: '32px',
                height: '32px',
                border: '1px solid #DCDFE6',
                borderRadius: '4px',
                backgroundColor: '#fff',
                cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: currentPage >= totalPages ? '#CCCCCC' : '#666666'
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* CSS样式 - 使用CSS hover替代onMouseEnter/onMouseLeave */}
      <style>{`
        .add-machine-btn:hover {
          background-color: #29A2FF !important;
        }

        .filter-select:not(:disabled):hover {
          border-color: #0089FF !important;
        }

        .filter-select:focus {
          border-color: #0089FF !important;
        }

        .search-input::placeholder {
          color: #BFBFBF;
        }

        .search-btn:hover {
          background-color: #F5F5F5;
        }

        .table-row-hover {
          transition: background-color 0.15s ease;
        }

        .table-row-hover:hover {
          background-color: #F8F8F9;
        }

        .table-row-hover:hover td {
          background-color: #F8F8F9 !important;
        }

        .table-link {
          transition: opacity 0.15s ease;
        }

        .table-link:hover {
          opacity: 0.8;
        }

        .pagination-btn:not(:disabled):hover {
          border-color: #0089FF !important;
        }
      `}</style>
    </div>
  );
}