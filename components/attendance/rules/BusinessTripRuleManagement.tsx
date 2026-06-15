import { ArrowLeft, Search, Star, FileText, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AddBusinessTripRuleSheet } from './AddBusinessTripRuleSheet';
import { EditBusinessTripRuleSheet } from './EditBusinessTripRuleSheet';
import { StandardTable } from '../../shared/StandardTable';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../ui/alert-dialog';
import videoButtonImg from "/assets/video-help-badge.png";
import qrCodeImage from "/assets/quick-approval-overtime-qr.png";

interface BusinessTripRuleManagementProps {
  onBack: () => void;
}

// 规则数据类型
export interface BusinessTripRule {
  id: number;
  name: string;
  content: string;
  scope: string;
  needCheckIn?: boolean;
  checkInRule?: 'auto' | 'manual';
  beforeStartTime?: string;
  afterEndTime?: string;
}

export function BusinessTripRuleManagement({ onBack }: BusinessTripRuleManagementProps) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<BusinessTripRule | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<BusinessTripRule | null>(null);
  const [showCollectionPage, setShowCollectionPage] = useState(false);
  const [hoveredApprovalButton, setHoveredApprovalButton] = useState<number | null>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  
  // 使用状态管理规则列表
  const [rules, setRules] = useState<BusinessTripRule[]>([
    {
      id: 1,
      name: '外出出差默认规则',
      content: '外出、出差无需打卡',
      scope: '全公司（设置了其他规则的除外）',
    },
    {
      id: 2,
      name: '0821',
      content: '外出、出差需打卡\n需以或到规避卡\n外出、出差打卡时间范围：开始前1小时30分内，结束后1小时30分钟',
      scope: '未使用',
    },
    {
      id: 3,
      name: '规则3',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      id: 4,
      name: '规则4',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      id: 5,
      name: '规则5',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      id: 6,
      name: '规则6',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      id: 7,
      name: '规则7',
      content: '测试规则内容',
      scope: '全公司',
    },
    {
      id: 8,
      name: '规则8',
      content: '测试规则内容',
      scope: '全公司',
    }
  ]);

  // 处理新增规则
  const handleAddRule = (ruleData: Omit<BusinessTripRule, 'id'>) => {
    const newRule: BusinessTripRule = {
      ...ruleData,
      id: Date.now(), // 使用时间戳作为唯一ID
    };
    
    // 新规则添加到数组最前面
    setRules(prevRules => [newRule, ...prevRules]);
  };

  // 处理编辑规则
  const handleEditRule = (ruleData: BusinessTripRule) => {
    setRules(prevRules => 
      prevRules.map(rule => 
        rule.id === ruleData.id ? ruleData : rule
      )
    );
  };

  // 处理删除规则
  const handleDeleteRule = () => {
    if (ruleToDelete) {
      setRules(prevRules => prevRules.filter(rule => rule.id !== ruleToDelete.id));
      setIsDeleteDialogOpen(false);
      setRuleToDelete(null);
    }
  };

  const approvalTypes = [
    { label: '出差' },
    { label: '出差c' },
    { label: '出差0324' },
    { label: '外出' },
    { label: '外出C' },
  ];

  // 定义表格列配置
  const columns = [
    {
      key: 'name',
      title: '名称',
      width: '20%',
    },
    {
      key: 'content',
      title: '规则内容',
      width: '40%',
      render: (value: string) => (
        <span className="text-sm whitespace-pre-line">{value}</span>
      ),
    },
    {
      key: 'scope',
      title: '应用范围',
      width: '25%',
      render: (value: string) => (
        <span className={`text-sm ${value === '未使用' ? 'text-muted-foreground' : ''}`}>{value}</span>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '15%',
      align: 'left' as const,
      render: (_: any, row: any) => (
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => {
              setSelectedRule(row);
              setIsEditSheetOpen(true);
            }}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRuleToDelete(row);
              setIsDeleteDialogOpen(true);
            }}
            className="h-auto p-0 text-sm hover:text-[#1890FF]/80"
            style={{ color: '#1890FF' }}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 题区域 */}
      <div className="bg-white border-b border-gray-200 flex items-center flex-shrink-0" style={{ height: '48px', paddingLeft: '20px', paddingRight: '24px', gap: '4px' }}>
        <button onClick={onBack} className="rounded p-1 cursor-pointer">
          <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-bold text-[#333333]" style={{ fontSize: '16px' }}>外出、出差规则</h1>
        <img 
          src={videoButtonImg}
          alt="视频说明"
          className="cursor-pointer"
          style={{ width: '58px', height: '16px', objectFit: 'cover' }}
          onClick={() => window.open('https://alidocs.dingtalk.com/i/p/Qrkoz3py2breX6L7e3RmQMxOWQnobmaP', '_blank')}
        />
      </div>

      {/* 可滚动内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 操作栏 */}
        <div className="px-6 flex items-center justify-between" style={{ marginTop: '20px', marginBottom: '13px', height: '32px' }}>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-[4px]" style={{ width: '180px', height: '32px' }} onClick={() => setIsAddSheetOpen(true)}>
            + 新增外出、出差规则
          </Button>
          
          <div className="relative w-80">
            <input
              type="text"
              placeholder="请输入规则名称"
              className="w-full pl-3 pr-10 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary h-8"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* 表格 */}
        <div className="mb-4 px-6">
          <StandardTable
            columns={columns}
            data={rules}
            rowKey="id"
            emptyText="暂无外出、出差规则，请点击上方按钮新增"
          />
        </div>

        {/* 分页 */}
        <div className="py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm text-foreground">共2项</div>
          </div>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded">
              &lt;
            </button>
            <button className="w-8 h-8 flex items-center justify-center bg-primary text-primary-foreground rounded">
              1
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded">
              &gt;
            </button>
          </div>
        </div>

        {/* 快速审批入口 */}
        <div style={{ marginLeft: '20px', marginRight: '20px', marginTop: '12px', marginBottom: '150px' }}>
          <div style={{ backgroundColor: '#F1F2F3', padding: '12px 16px', borderRadius: '8px' }}>
            <div style={{ fontSize: '14px', margin: '6px 0', color: '#000000' }}>
              员工可以通过以下审批单提交外出、出差申请
            </div>
            <div className="flex flex-wrap gap-2">
              {approvalTypes.map((type, index) => (
                <div key={index} className="relative">
                  <button 
                    ref={(el) => (buttonRefs.current[index] = el)}
                    className="bg-white border border-gray-300 rounded flex items-center hover:bg-gray-50" 
                    style={{ minHeight: '32px', padding: '5px 16px' }}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setPopoverPosition({
                        top: rect.top - 8,
                        left: rect.left + rect.width / 2
                      });
                      setHoveredApprovalButton(index);
                    }}
                    onMouseLeave={() => setHoveredApprovalButton(null)}
                  >
                    <svg className="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', marginRight: '6px', flexShrink: 0 }}>
                      <path d="M411.3408 503.7568a4.1728 4.1728 0 0 0-0.768-6.0928l-244.5568-178.0224a4.5568 4.5568 0 0 0-6.4256 1.0752c-28.672 45.9008 1.2032 120.9088 68.8384 170.1376s148.224 54.5536 182.912 12.9024z" fill="#8a8a8a"></path>
                      <path d="M914.9696 490.9568v-0.4096c-0.2048-0.8192-0.4608-1.6128-0.7168-2.56s-0.4864-1.4848-0.768-2.2016l-0.2304-0.5632a39.9616 39.9616 0 0 0-10.24-14.8992L591.2064 187.8016l19.456-24.576a101.12 101.12 0 0 0-16.512-141.5936 101.0944 101.0944 0 0 0-141.568 16.512L413.8496 87.04 323.584 21.12a36.48 36.48 0 0 0-51.2 6.016L115.584 154.3936a36.48 36.48 0 0 0 6.016 51.2l413.1072 304.896a36.48 36.48 0 0 0 51.2-6.016l64-154.2912 170.4448 154.5728-251.3408 305.7152c-10.9568-0.896-22.016-1.408-33.28-1.408C392.96 808.96 269.696 883.6864 212.48 991.5392 204.8 1006.08 214.5792 1024 229.9392 1024h611.6608c15.36 0 25.1648-17.92 17.5104-32.4608-39.936-75.1616-111.8976-134.144-200.2176-163.0208l248.192-302.08a40.3968 40.3968 0 0 0 7.8848-35.4816z" fill="#8a8a8a"></path>
                    </svg>
                    <span className="text-sm text-gray-700" style={{ wordBreak: 'break-word' }}>{type.label}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Portal 悬浮窗 */}
        {hoveredApprovalButton !== null && typeof document !== 'undefined' && createPortal(
          <div 
            className="fixed bg-white rounded-lg shadow-lg"
            style={{ 
              top: `${popoverPosition.top}px`,
              left: `${popoverPosition.left}px`,
              transform: 'translate(-50%, -100%)',
              width: '192px', 
              padding: '12px 16px',
              zIndex: 9999
            }}
            onMouseEnter={() => setHoveredApprovalButton(hoveredApprovalButton)}
            onMouseLeave={() => setHoveredApprovalButton(null)}
          >
            <img 
              src={qrCodeImage} 
              alt="QR Code" 
              className="mx-auto mb-2"
              style={{ width: '160px', height: '160px' }}
            />
            <p className="text-xs text-center text-gray-600">
              手机端可用钉钉扫码申请
            </p>
            <div 
              className="fixed w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white" 
              style={{ 
                top: `${popoverPosition.top}px`,
                left: `${popoverPosition.left}px`,
                transform: 'translate(-50%, 0)',
                filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.1))'
              }}
            />
          </div>,
          document.body
        )}

        {/* 新增规则弹窗 */}
        <AddBusinessTripRuleSheet 
          open={isAddSheetOpen} 
          onOpenChange={setIsAddSheetOpen} 
          onAddRule={handleAddRule}
        />
        {/* 编辑规则弹窗 */}
        <EditBusinessTripRuleSheet 
          open={isEditSheetOpen} 
          onOpenChange={setIsEditSheetOpen} 
          rule={selectedRule} 
          onEditRule={handleEditRule}
        />
        {/* 删除规则弹窗 */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent className="sm:max-w-md" aria-describedby="delete-business-trip-rule-description">
            <AlertDialogHeader>
              <AlertDialogTitle>删除确认</AlertDialogTitle>
              <AlertDialogDescription id="delete-business-trip-rule-description">
                是否删除规则"{ruleToDelete?.name}"
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-6">
              <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>取消</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-primary hover:bg-primary/90"
                onClick={handleDeleteRule}
              >
                确定
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}