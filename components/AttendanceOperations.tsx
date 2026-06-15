import { Search } from 'lucide-react';
import { useState } from 'react';

interface OperationRule {
  id: number;
  name: string;
  content: string;
  scope: string;
}

export function AttendanceOperations() {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const rules: OperationRule[] = [
    {
      id: 1,
      name: '默认设备权限',
      content: '本组织、联系主管、无组织下、联系管理员、员工组织、联系管理员、维保、联系管理员',
      scope: '全公司（设置了默认权限的除外）',
    },
    {
      id: 2,
      name: '2343',
      content: '本组织、联系管理员、无组织下、联系管理员、员工组织、联系管理员、维保、联系管理员',
      scope: '未使用',
    }
  ];

  const handleEdit = (id: number) => {
    console.log('编辑运维规则', id);
  };

  const handleDelete = (id: number) => {
    console.log('删除运维规则', id);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 标题栏 - 48px高度 */}
      <div className="flex items-center px-6 border-b border-gray-200" style={{ height: '48px' }}>
        <h1 className="text-base font-bold" style={{ color: '#333333' }}>
          考勤运维
        </h1>
      </div>

      {/* 筛选栏 - 距离标题栏20px */}
      <div className="px-6" style={{ paddingTop: '20px' }}>
        <div className="flex items-center gap-3">
          {/* 新增运维规则按钮 */}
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
          >
            + 新增运维规则
          </button>
        </div>

        {/* 搜索框 - 距离按钮20px */}
        <div className="flex items-center gap-2" style={{ marginTop: '20px' }}>
          <input
            type="text"
            placeholder="请输入运维名称"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="border border-gray-200 focus:outline-none transition-colors"
            style={{
              height: '32px',
              paddingLeft: '12px',
              paddingRight: '12px',
              borderRadius: '5px',
              fontSize: '14px',
              width: '240px',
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
                名称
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
                规则内容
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
                应用范围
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
            {rules.map((rule, index) => (
              <tr
                key={rule.id}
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
                  {rule.name}
                </td>
                <td
                  style={{
                    padding: '16px',
                    fontSize: '14px',
                    color: '#666666',
                    verticalAlign: 'middle',
                  }}
                >
                  {rule.content}
                </td>
                <td
                  style={{
                    padding: '16px',
                    fontSize: '14px',
                    color: '#666666',
                    verticalAlign: 'middle',
                  }}
                >
                  {rule.scope}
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
                      onClick={() => handleEdit(rule.id)}
                    >
                      编辑
                    </button>
                    <button
                      className="hover:underline transition-all"
                      style={{ color: '#0089FF' }}
                      onClick={() => handleDelete(rule.id)}
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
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
          共{rules.length}项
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
