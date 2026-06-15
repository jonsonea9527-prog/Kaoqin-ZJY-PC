import { useState } from 'react';
import { ChevronLeft, Search, Calendar } from 'lucide-react';

interface PayslipPageProps {
  onBack: () => void;
}

export function PayslipPage({ onBack }: PayslipPageProps) {
  const [selectedMonth, setSelectedMonth] = useState('2026年01月');
  const [selectedStatus, setSelectedStatus] = useState('全部');
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="flex flex-col h-full bg-white">

      {/* 【模块B】可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>

            {/* 创建工资条区域 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <h2 className="text-[#333333] mb-3" style={{ fontSize: '14px', fontWeight: 'bold' }}>创建工资条</h2>
              <div className="flex gap-4">
                {/* 上传 Excel 工资表 */}
                <div
                  className="flex-1 flex items-center gap-3 border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-[#0089FF] transition-colors"
                  style={{ height: '72px' }}
                >
                  {/* Excel 图标 */}
                  <div className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center" style={{ backgroundColor: '#E8F5E9' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="2" width="18" height="20" rx="2" fill="#4CAF50" />
                      <path d="M7 7h4l2 3.5L15 7h4l-4 5.5L19 18h-4l-2-3.5L11 18H7l4-5.5L7 7z" fill="white" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[#333333]" style={{ fontSize: '14px', fontWeight: 'bold' }}>上传 Excel 工资表</div>
                    <div className="text-gray-500" style={{ fontSize: '12px', marginTop: '2px' }}>无需下载模板，一键智能生成工资条</div>
                  </div>
                </div>

                {/* 选择在线工资表 */}
                <div
                  className="flex-1 flex items-center gap-3 rounded-lg p-4 cursor-pointer transition-colors"
                  style={{ height: '72px', backgroundColor: '#EBF1FF', border: '1px solid #C5D4F7' }}
                >
                  {/* 在线表格图标 */}
                  <div className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center" style={{ backgroundColor: '#D6E4FF' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="18" height="18" rx="2" fill="#4285F4" />
                      <path d="M7 8h10M7 12h10M7 16h6" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[#333333]" style={{ fontSize: '14px', fontWeight: 'bold' }}>选择在线工资表</div>
                    <div className="text-gray-500" style={{ fontSize: '12px', marginTop: '2px' }}>无需上传，每月自动同步工资数据</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 工资条列表区域 */}
            <div style={{ marginLeft: '24px', marginRight: '24px', marginTop: '28px' }}>
              <h2 className="text-[#333333] mb-3" style={{ fontSize: '14px', fontWeight: 'bold' }}>工资条</h2>

              {/* 筛选栏 */}
              <div className="flex items-center justify-between">
                {/* 左侧筛选 */}
                <div className="flex items-center gap-3">
                  {/* 月份选择器 */}
                  <div
                    className="flex items-center border border-gray-300 rounded bg-white"
                    style={{ borderRadius: '5px', height: '32px', padding: '0 10px', gap: '6px' }}
                  >
                    <span className="text-[#333333]" style={{ fontSize: '13px' }}>{selectedMonth}</span>
                    <Calendar className="w-4 h-4 text-gray-400" />
                  </div>

                  {/* 状态下拉 */}
                  <div className="relative">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="h-8 px-3 pr-8 rounded border border-gray-300 text-sm cursor-pointer appearance-none bg-white focus:outline-none focus:border-[#0089FF]"
                      style={{
                        color: '#333333',
                        fontSize: '13px',
                        borderRadius: '5px',
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666666' d='M6 8L2 4h8z'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 0.5rem center',
                        backgroundSize: '12px'
                      }}
                    >
                      <option value="全部">全部</option>
                      <option value="已发送">已发送</option>
                      <option value="未发送">未发送</option>
                    </select>
                  </div>
                </div>

                {/* 右侧搜索框 */}
                <div
                  className="flex items-center border border-gray-300 rounded"
                  style={{ borderRadius: '5px', width: '200px', height: '32px' }}
                >
                  <input
                    type="text"
                    placeholder="输入工资条名称"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    className="flex-1 px-3 text-sm outline-none bg-transparent"
                    style={{ fontSize: '12px', color: '#333' }}
                  />
                  <button
                    className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                    style={{ width: '36px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                  >
                    <Search className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* 空状态 */}
            <div className="flex flex-col items-center justify-center" style={{ marginTop: '80px' }}>
              {/* 空箱子图标 */}
              <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* 箱子主体 */}
                <path d="M30 45 L60 30 L90 45 L90 75 L60 90 L30 75 Z" fill="white" stroke="#D0D5DD" strokeWidth="1.5" />
                {/* 箱子顶面 */}
                <path d="M30 45 L60 30 L90 45 L60 60 Z" fill="#F9FAFB" stroke="#D0D5DD" strokeWidth="1.5" />
                {/* 箱子盖子左 */}
                <path d="M30 45 L50 35 L60 45 L40 55 Z" fill="white" stroke="#D0D5DD" strokeWidth="1.5" />
                {/* 箱子盖子右 */}
                <path d="M90 45 L70 35 L60 45 L80 55 Z" fill="white" stroke="#D0D5DD" strokeWidth="1.5" />
                {/* 蓝色纸条 */}
                <rect x="45" y="38" width="30" height="20" rx="2" fill="#A8C5F7" opacity="0.8" transform="rotate(-5 45 38)" />
                <rect x="48" y="42" width="24" height="3" rx="1" fill="white" opacity="0.7" transform="rotate(-5 48 42)" />
                <rect x="48" y="48" width="18" height="3" rx="1" fill="white" opacity="0.7" transform="rotate(-5 48 48)" />
                {/* 装饰线条 */}
                <path d="M55 22 L55 28" stroke="#D0D5DD" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M65 20 L65 26" stroke="#D0D5DD" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M50 25 L52 28" stroke="#D0D5DD" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M70 23 L68 26" stroke="#D0D5DD" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <p className="text-gray-400" style={{ fontSize: '14px', marginTop: '16px' }}>暂无工资条发送记录</p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}