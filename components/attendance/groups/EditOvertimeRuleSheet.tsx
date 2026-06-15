import { X, User, ChevronDown } from 'lucide-react';
import { Button } from '../../ui/button';
import { Switch } from '../../ui/switch';
import { Checkbox } from '../../ui/checkbox';
import { useState } from 'react';

interface EditOvertimeRuleSheetProps {
  isOpen: boolean;
  onClose: () => void;
  ruleName: string | null;
  onOpenMoreRules?: () => void;
}

export function EditOvertimeRuleSheet({ isOpen, onClose, ruleName, onOpenMoreRules }: EditOvertimeRuleSheetProps) {
  const [activeTab, setActiveTab] = useState<'workday' | 'restday' | 'holiday'>('workday');

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-black/20 z-[100]"
        onClick={onClose}
      />
      
      {/* 侧边抽屉 */}
      <div className="fixed right-0 top-0 bottom-0 w-[560px] bg-white shadow-xl z-[101] flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg">编辑加班规则</h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* 规则名称 */}
          <div className="mb-6">
            <label className="block text-sm text-foreground mb-2">
              <span className="text-red-500">*</span> 规则名称
            </label>
            <div className="relative">
              <input
                type="text"
                defaultValue={ruleName || ''}
                placeholder="请输入"
                maxLength={30}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                6/30
              </span>
            </div>
          </div>

          {/* 应用范围 */}
          <div className="mb-6">
            <label className="block text-sm text-foreground mb-2">应用范围</label>
            <div className="px-3 py-2 border border-border rounded-lg text-sm bg-muted text-muted-foreground">
              全公司（设置了其他加班规则的除外）
            </div>
          </div>

          {/* 负责人 */}
          <div className="mb-6">
            <label className="flex items-center gap-1 text-sm text-foreground mb-2">
              负责人
              <User className="w-4 h-4 text-muted-foreground" />
            </label>
            <div className="relative w-1/2">
              <div className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-muted flex items-center gap-2 cursor-pointer hover:bg-muted/80">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-foreground">条禁单</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />
              </div>
            </div>
          </div>

          {/* 工作日/休息日/节假日 标签页 */}
          <div className="mb-6">
            <div className="flex gap-6 border-b border-border">
              <button 
                className={`pb-3 text-sm ${activeTab === 'workday' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('workday')}
              >
                工作日
              </button>
              <button 
                className={`pb-3 text-sm ${activeTab === 'restday' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('restday')}
              >
                休息日
              </button>
              <button 
                className={`pb-3 text-sm ${activeTab === 'holiday' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('holiday')}
              >
                节假日
              </button>
            </div>

            {/* 允许加班 */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground">允许加班</span>
                <Switch defaultChecked className="data-[state=checked]:bg-primary" />
              </div>

              {/* 工作日内容 */}
              {activeTab === 'workday' && (
                <>
                  {/* 允许加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">允许加班时间</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Checkbox id="edit-before-work" defaultChecked className="data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                        <label htmlFor="edit-before-work" className="text-sm text-foreground cursor-pointer">
                          上班前
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="edit-rest-time" className="data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                        <label htmlFor="edit-rest-time" className="text-sm text-foreground cursor-pointer">
                          班中的休息时间
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="edit-after-work" defaultChecked className="data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                        <label htmlFor="edit-after-work" className="text-sm text-foreground cursor-pointer">
                          下班后
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-calc-approval" name="edit-workday-calc" className="w-4 h-4 accent-primary cursor-pointer" defaultChecked />
                        <label htmlFor="edit-workday-calc-approval" className="text-sm text-foreground cursor-pointer">
                          按审批时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-calc-clock" name="edit-workday-calc" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-workday-calc-clock" className="text-sm text-foreground cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-calc-no-approval" name="edit-workday-calc" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-workday-calc-no-approval" className="text-sm text-foreground cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-calc-min" name="edit-workday-calc" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-workday-calc-min" className="text-sm text-foreground cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 加班起算时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">加班起算时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>下班</span>
                      <input 
                        type="number" 
                        defaultValue={30}
                        className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟后算加班</span>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">最小加班时间</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>班前加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={30}
                          className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>班后加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={30}
                          className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>累计加班少于</span>
                        <input 
                          type="number" 
                          defaultValue={30}
                          className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span>分钟，不计入加班</span>
                      </div>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">扣除休息时间</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-workday-rest-period" name="edit-workday-rest-deduct" className="mt-0.5" defaultChecked />
                        <div className="flex-1">
                          <label htmlFor="edit-workday-rest-period" className="text-sm text-gray-700 cursor-pointer block mb-2">
                            按休息时段扣除
                          </label>
                          <div className="flex items-center gap-3 text-sm text-gray-700">
                            <span>休息开始:</span>
                            <input 
                              type="time" 
                              defaultValue="05:00"
                              className="px-2 py-1 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                            <span>休息结束:</span>
                            <input 
                              type="time" 
                              defaultValue="06:00"
                              className="px-2 py-1 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-rest-duration" name="edit-workday-rest-deduct" className="mt-0.5" />
                        <label htmlFor="edit-workday-rest-duration" className="text-sm text-gray-700 cursor-pointer">
                          按加班时长扣除
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 加班时长计为调休或加班费 */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">加班时长计为调休或加班费</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-type-leave" name="edit-workday-type" className="w-4 h-4 accent-primary cursor-pointer" defaultChecked />
                        <label htmlFor="edit-workday-type-leave" className="text-sm text-foreground cursor-pointer">
                          计为调休
                        </label>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-900 ml-6">
                        <span className="whitespace-nowrap">按照</span>
                        <input 
                          type="number" 
                          defaultValue={1.00}
                          step={0.01}
                          className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                        />
                        <span className="whitespace-nowrap">倍计为调休时长，并关联假期项</span>
                        <select className="px-2 py-1 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white flex-shrink-0">
                          <option>调休假</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-type-pay" name="edit-workday-type" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-workday-type-pay" className="text-sm text-foreground cursor-pointer">
                          计为加班费
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-workday-type-choice" name="edit-workday-type" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-workday-type-choice" className="text-sm text-foreground cursor-pointer">
                          员工自主选择
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* 休息日内容 */}
              {activeTab === 'restday' && (
                <>
                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-calc-approval" name="edit-rest-calc" className="mt-0.5" />
                        <label htmlFor="edit-rest-calc-approval" className="text-sm text-gray-700 cursor-pointer">
                          按审批时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-calc-clock" name="edit-rest-calc" className="mt-0.5" defaultChecked />
                        <label htmlFor="edit-rest-calc-clock" className="text-sm text-gray-700 cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-calc-no-approval" name="edit-rest-calc" className="mt-0.5" />
                        <label htmlFor="edit-rest-calc-no-approval" className="text-sm text-gray-700 cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-calc-min" name="edit-rest-calc" className="mt-0.5" />
                        <label htmlFor="edit-rest-calc-min" className="text-sm text-gray-700 cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">最小加班时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>累计加班以下</span>
                      <input 
                        type="number" 
                        defaultValue={0}
                        className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟，不计入加班</span>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">扣除休息时间</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-rest-deduct-period" name="edit-rest-deduct" className="w-4 h-4 accent-primary cursor-pointer" defaultChecked />
                        <label htmlFor="edit-rest-deduct-period" className="text-sm text-foreground cursor-pointer">
                          按休息时段扣除
                        </label>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-900 ml-6">
                        <span className="whitespace-nowrap">休息开始</span>
                        <input 
                          type="time" 
                          defaultValue="12:00"
                          className="px-3 py-1.5 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span className="whitespace-nowrap">休息结束</span>
                        <input 
                          type="time" 
                          defaultValue="13:00"
                          className="px-3 py-1.5 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/80 transition-colors flex-shrink-0">
                          <span className="text-lg leading-none">+</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-rest-deduct-duration" name="edit-rest-deduct" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-rest-deduct-duration" className="text-sm text-foreground cursor-pointer">
                          按加班时长扣除
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 加班时长计为请假或加班费 */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">加班时长计为请假或加班费</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-type-leave" name="edit-rest-type" className="mt-0.5" defaultChecked />
                        <div className="flex-1">
                          <label htmlFor="edit-rest-type-leave" className="text-sm text-gray-700 cursor-pointer block mb-2">
                            计为调休
                          </label>
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="whitespace-nowrap">按照</span>
                            <input 
                              type="number" 
                              defaultValue={1.00}
                              step={0.01}
                              className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                            />
                            <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                            <select className="px-2 py-1 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white flex-shrink-0">
                              <option>调休</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-type-pay" name="edit-rest-type" className="mt-0.5" />
                        <label htmlFor="edit-rest-type-pay" className="text-sm text-gray-700 cursor-pointer">
                          计为加班费
                        </label>
                      </div>

                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-rest-type-choice" name="edit-rest-type" className="mt-0.5" />
                        <label htmlFor="edit-rest-type-choice" className="text-sm text-gray-700 cursor-pointer">
                          员工自主选择
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* 节假日内容 */}
              {activeTab === 'holiday' && (
                <>
                  {/* 仅选定节假日加班记为节假日加班 */}
                  <div className="mb-6">
                    <div className="text-sm text-gray-500">
                      仅选定节假日加班记为节假日加班
                    </div>
                  </div>

                  {/* 计算方式 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">计算方式</label>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-calc-approval" name="edit-holiday-calc" className="mt-0.5" defaultChecked />
                        <label htmlFor="edit-holiday-calc-approval" className="text-sm text-gray-700 cursor-pointer">
                          按审批时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-calc-clock" name="edit-holiday-calc" className="mt-0.5" />
                        <label htmlFor="edit-holiday-calc-clock" className="text-sm text-gray-700 cursor-pointer">
                          在审批的时段内，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-calc-no-approval" name="edit-holiday-calc" className="mt-0.5" />
                        <label htmlFor="edit-holiday-calc-no-approval" className="text-sm text-gray-700 cursor-pointer">
                          无需审批，按打卡时长计算
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-calc-min" name="edit-holiday-calc" className="mt-0.5" />
                        <label htmlFor="edit-holiday-calc-min" className="text-sm text-gray-700 cursor-pointer">
                          审批时长和打卡时长取小值计算
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 最小加班时间 */}
                  <div className="mb-6">
                    <label className="block text-sm text-foreground mb-3">最小加班时间</label>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span>累计加班以下</span>
                      <input 
                        type="number" 
                        defaultValue={30}
                        className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <span>分钟，不计入加班</span>
                    </div>
                  </div>

                  {/* 扣除休息时间 */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">扣除休息时间</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-holiday-deduct-period" name="edit-holiday-deduct" className="w-4 h-4 accent-primary cursor-pointer" defaultChecked />
                        <label htmlFor="edit-holiday-deduct-period" className="text-sm text-foreground cursor-pointer">
                          按休息时段扣除
                        </label>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-900 ml-6">
                        <span className="whitespace-nowrap">休息开始</span>
                        <input 
                          type="time" 
                          defaultValue="12:00"
                          className="px-3 py-1.5 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span className="whitespace-nowrap">休息结束</span>
                        <input 
                          type="time" 
                          defaultValue="13:00"
                          className="px-3 py-1.5 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/80 transition-colors flex-shrink-0">
                          <span className="text-lg leading-none">+</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="radio" id="edit-holiday-deduct-duration" name="edit-holiday-deduct" className="w-4 h-4 accent-primary cursor-pointer" />
                        <label htmlFor="edit-holiday-deduct-duration" className="text-sm text-foreground cursor-pointer">
                          按加班时长扣除
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 加班时长计为调休或加班费 */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-foreground">加班时长计为调休或加班费</span>
                      <Switch defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-type-leave" name="edit-holiday-type" className="mt-0.5" defaultChecked />
                        <div className="flex-1">
                          <label htmlFor="edit-holiday-type-leave" className="text-sm text-gray-700 cursor-pointer block mb-2">
                            计为调休
                          </label>
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="whitespace-nowrap">按照</span>
                            <input 
                              type="number" 
                              defaultValue={1.00}
                              step={0.01}
                              className="w-20 px-2 py-1 border border-border rounded text-center focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
                            />
                            <span className="whitespace-nowrap">倍计为调休时长，并关联假期类别</span>
                            <select className="px-2 py-1 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white flex-shrink-0">
                              <option>调休</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-type-pay" name="edit-holiday-type" className="mt-0.5" />
                        <label htmlFor="edit-holiday-type-pay" className="text-sm text-gray-700 cursor-pointer">
                          计为加班费
                        </label>
                      </div>

                      <div className="flex items-start gap-2">
                        <input type="radio" id="edit-holiday-type-choice" name="edit-holiday-type" className="mt-0.5" />
                        <label htmlFor="edit-holiday-type-choice" className="text-sm text-gray-700 cursor-pointer">
                          员工自主选择
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 更多规则设置按钮 */}
          <div className="mt-6">
            <button 
              onClick={() => {
                if (onOpenMoreRules) {
                  onOpenMoreRules();
                  onClose();
                }
              }}
              className="text-sm text-primary hover:text-primary/80"
            >
              更多规则设置
            </button>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="border-primary text-primary hover:bg-primary/10">
            取消
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            保存
          </Button>
        </div>
      </div>
    </>
  );
}