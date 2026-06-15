import { Search, Plus, X, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { useState } from 'react';
import { OperationRuleDrawer } from '../OperationRuleDrawer';

export function AttendanceOperations() {
  const [searchValue, setSearchValue] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rulesData = [
    {
      id: -1,
      name: '默认运维规则',
      rules: [
        '未排班 : 联系主管',
        '无法打卡 : 联系管理员',
        '员工统计 : 联系管理员',
        '考勤常用手机 : 联系管理员',
        '申诉 : 联系管理员'
      ],
      scope: '全公司（设置了其他规则的除外）',
      isDefault: true
    },
    {
      id: 993000027,
      name: '1',
      rules: [
        '未排班 : 联系管理员',
        '无法打卡 : 联系管理员',
        '员工统计 : 联系管理员',
        '考勤常用手机 : 联系管理员',
        '申诉 : 联系管理员'
      ],
      scope: '未使用',
      isDefault: false
    },
    {
      id: 1008110046,
      name: '测试新规则',
      rules: [
        '未排班 : 联系管理员',
        '无法打卡 : 联系管理员',
        '员工统计 : 联系管理员',
        '考勤常用手机 : 联系主管',
        '申诉 : 联系管理员'
      ],
      scope: '佳宇测试考勤组',
      isDefault: false
    },
    {
      id: 648040391,
      name: '2343',
      rules: [
        '未排班 : 联系管理员',
        '无法打卡 : 联系管理员',
        '员工统计 : 联系管理员',
        '考勤常用手机 : 联系管理员',
        '申诉 : 联系管理员'
      ],
      scope: '未使用',
      isDefault: false
    }
  ];

  const filteredRules = rulesData.filter(rule =>
    rule.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  const paginatedRules = filteredRules.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPages = Math.ceil(filteredRules.length / pageSize);

  return (
    <div className="h-full flex flex-col bg-white" style={{ minWidth: '820px' }}>
      {/* 标题栏 - 页面标准一规范：高度48px */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '24px', paddingRight: '24px' }}>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>考勤运维</h1>
      </div>

      {/* 主内容区 - padding 20px */}
      <div className="flex-1 overflow-auto" style={{ padding: '20px' }}>
        {/* 操作栏 - 距离标题栏20px（已通过内容区padding实现） */}
        <div className="mb-4 flex items-center justify-between">
          {/* 左侧：新增运维规则按钮 - 138*32，圆角4px */}
          <button
            type="button"
            className="flex items-center gap-2 text-white hover-button"
            style={{
              width: '138px',
              height: '32px',
              backgroundColor: '#0089FF',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              justifyContent: 'center',
              transition: 'background-color 0.2s'
            }}
            onClick={() => setDrawerOpen(true)}
          >
            <Plus size={16} />
            <span>新增运维规则</span>
          </button>

          {/* 右侧：搜索框 - 250*32 */}
          <div
            className="flex items-center border border-gray-300 rounded bg-white"
            style={{
              width: '250px',
              height: '32px',
              borderRadius: '5px',
              paddingLeft: '12px',
              paddingRight: '12px'
            }}
          >
            <Search size={16} style={{ color: '#999', marginRight: '8px', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="请输入规则名称"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                color: '#333',
                backgroundColor: 'transparent'
              }}
            />
            {searchValue && (
              <button
                onClick={() => setSearchValue('')}
                style={{
                  marginLeft: '8px',
                  color: '#999',
                  cursor: 'pointer',
                  backgroundColor: 'transparent',
                  border: 'none',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* 表格 - 页面标准一规范 */}
        <div style={{ borderTop: '1px solid #E8E8E8', borderBottom: '1px solid #E8E8E8', borderRadius: '8px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {/* 表头 - 背景色 #F8F8F9，高度48px，文字灰色 */}
            <thead>
              <tr style={{ backgroundColor: '#F8F8F9', height: '48px' }}>
                <th style={{
                  padding: '0 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#86909C',
                  textAlign: 'left',
                  borderBottom: '1px solid #E8E8E8',
                  width: '20%'
                }}>
                  名称
                </th>
                <th style={{
                  padding: '0 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#86909C',
                  textAlign: 'left',
                  borderBottom: '1px solid #E8E8E8',
                  width: '280px'
                }}>
                  规则内容
                </th>
                <th style={{
                  padding: '0 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#86909C',
                  textAlign: 'left',
                  borderBottom: '1px solid #E8E8E8'
                }}>
                  应用范围
                </th>
                <th style={{
                  padding: '0 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#86909C',
                  textAlign: 'center',
                  borderBottom: '1px solid #E8E8E8',
                  width: '104px'
                }}>
                  操作
                </th>
              </tr>
            </thead>

            {/* 表体 - 行高52px */}
            <tbody>
              {paginatedRules.map((rule, index) => (
                <tr
                  key={rule.id}
                  className="table-row-hover"
                  style={{
                    borderBottom: index === paginatedRules.length - 1 ? 'none' : '1px solid #E8E8E8',
                    height: '52px'
                  }}
                >
                  <td style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    color: '#333333',
                    verticalAlign: 'middle'
                  }}>
                    {rule.name}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    verticalAlign: 'middle'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {rule.rules.map((ruleText, idx) => (
                        <div key={idx} style={{ fontSize: '14px', color: '#333333', lineHeight: '20px' }}>
                          {ruleText}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    verticalAlign: 'middle'
                  }}>
                    {rule.scope === '未使用' ? (
                      <span style={{ color: '#86909C' }}>{rule.scope}</span>
                    ) : (
                      <span style={{ color: '#333333' }}>{rule.scope}</span>
                    )}
                  </td>
                  <td style={{
                    padding: '0 16px',
                    fontSize: '14px',
                    textAlign: 'center',
                    verticalAlign: 'middle'
                  }}>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', alignItems: 'center' }}>
                      <a
                        className="table-link"
                        style={{
                          color: '#0089FF',
                          cursor: 'pointer',
                          textDecoration: 'none',
                          fontSize: '14px'
                        }}
                        onClick={() => {
                          setEditingRule(rule);
                          setDrawerOpen(true);
                        }}
                      >
                        编辑
                      </a>
                      <a
                        className={rule.isDefault ? '' : 'table-link'}
                        style={{
                          color: rule.isDefault ? '#D9D9D9' : '#0089FF',
                          cursor: rule.isDefault ? 'not-allowed' : 'pointer',
                          textDecoration: 'none',
                          fontSize: '14px'
                        }}
                        onClick={() => {
                          if (!rule.isDefault) {
                            setSelectedRuleId(rule.id);
                            setDeleteDialogOpen(true);
                          }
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

        {/* 分页栏 - 标准分页器 */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '32px' }}>
          {/* 左侧：共多少项 */}
          <span style={{ fontSize: '14px', color: '#666666' }}>
            共 {filteredRules.length} 项
          </span>

          {/* 右侧：页码控件 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* 上一页按钮 */}
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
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
                onClick={() => setCurrentPage(page)}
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
              onClick={() => setCurrentPage(currentPage + 1)}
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

      {/* Operation Rule Drawer */}
      <OperationRuleDrawer 
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingRule(null);
        }}
        editingRule={editingRule}
      />

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <>
          {/* 透明遮罩层 */}
          <div
            onClick={() => setDeleteDialogOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(140, 140, 140, 0.3)',
              zIndex: 999
            }}
          />

          {/* 删除确认弹窗 */}
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 1000,
              width: '400px',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', gap: '12px' }}>
              {/* 警告图标 */}
              <div style={{ flexShrink: 0 }}>
                <AlertCircle size={20} style={{ color: '#FF8C00' }} />
              </div>
              
              {/* 提示文字 */}
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '14px', color: '#333', marginBottom: '24px' }}>
                  确定删除该运维则吗？
                </p>
                
                {/* 按钮 */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button
                    onClick={() => setDeleteDialogOpen(false)}
                    style={{
                      padding: '6px 16px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      backgroundColor: '#fff',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#333'
                    }}
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      console.log('删除规则:', selectedRuleId);
                      setDeleteDialogOpen(false);
                      setSelectedRuleId(null);
                    }}
                    style={{
                      padding: '6px 16px',
                      border: 'none',
                      borderRadius: '5px',
                      backgroundColor: '#0089FF',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    确定
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 底部空白区域 */}
      <div style={{ height: '100px' }} />

      {/* CSS样式 */}
      <style>{`
        .hover-button:hover {
          background-color: #29A2FF !important;
        }
        
        .table-row-hover {
          transition: background-color 0.15s ease;
        }
        
        .table-row-hover:hover {
          background-color: #F8F8F9;
        }
        
        .table-link {
          transition: opacity 0.15s ease;
        }
        
        .table-link:hover {
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
}