import { ArrowLeft, HelpCircle } from 'lucide-react';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useState } from 'react';

interface OtherRuleManagementProps {
  onBack: () => void;
}

export function OtherRuleManagement({ onBack }: OtherRuleManagementProps) {
  const [nonFullDayLeaveCheckIn, setNonFullDayLeaveCheckIn] = useState(true);
  const [allowCheckInNotInGroup, setAllowCheckInNotInGroup] = useState(true);
  const [photoApprovalCheckIn, setPhotoApprovalCheckIn] = useState(false);
  const [halfDayDurationMethod, setHalfDayDurationMethod] = useState('same-half');

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
        {/* 标题区域 */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl">其他规则</h1>
        </div>

        {/* 考勤白名单 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
          <h3 className="text-sm text-gray-900 mb-4">考勤白名单</h3>
          
          <div>
            <div className="text-sm text-gray-700 mb-2">考勤白名单（联系以出勤）</div>
            <div className="text-sm text-gray-600 mb-3">考勤组</div>
            <Select defaultValue="hr">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="人事" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hr">人事</SelectItem>
                <SelectItem value="admin">行政</SelectItem>
                <SelectItem value="tech">技术</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 请假相关规则 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
          <h3 className="text-sm text-gray-900 mb-4">请假相关规则</h3>
          
          {/* 非全天请假到达、离岗需打卡 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">非全天请假到达、离岗需打卡</span>
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </div>
              <Switch
                checked={nonFullDayLeaveCheckIn}
                onCheckedChange={setNonFullDayLeaveCheckIn}
              />
            </div>

            {/* 打卡时间范围 */}
            <div className="ml-0">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-gray-700">打卡时间范围</span>
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </div>
              
              <div className="flex items-center gap-4 mb-3">
                <span className="text-sm text-gray-600 w-16">请假前</span>
                <Select defaultValue="unlimited">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="不限" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unlimited">不限</SelectItem>
                    <SelectItem value="30min">30分钟内</SelectItem>
                    <SelectItem value="1hour">1小时内</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600 w-16">请假后</span>
                <Select defaultValue="unlimited">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="不限" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unlimited">不限</SelectItem>
                    <SelectItem value="30min">30分钟内</SelectItem>
                    <SelectItem value="1hour">1小时内</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* 请假、出差、外出中半天的时长定义 */}
          <div>
            <div className="text-sm text-gray-700 mb-3">请假、出差、外出中半天的时长定义</div>
            
            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="same-half"
                  checked={halfDayDurationMethod === 'same-half'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">全天班次时间的一半</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="exclude-rest-half"
                  checked={halfDayDurationMethod === 'exclude-rest-half'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">全天班次扣除休息时间后的一半</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="halfDayDuration"
                  value="rest-time-separator"
                  checked={halfDayDurationMethod === 'rest-time-separator'}
                  onChange={(e) => setHalfDayDurationMethod(e.target.value)}
                  className="w-4 h-4 text-blue-600 mt-0.5"
                />
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-700">以休息时间来分隔</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* 未在考勤组打卡规则 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
          <h3 className="text-sm text-gray-900 mb-4">未在考勤组打卡规则</h3>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">人员未在考勤组，允许打卡</span>
            <Switch
              checked={allowCheckInNotInGroup}
              onCheckedChange={setAllowCheckInNotInGroup}
            />
          </div>
        </div>

        {/* 拍照审批打卡 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">拍照审批打卡</span>
              <HelpCircle className="w-4 h-4 text-gray-400" />
            </div>
            <Switch
              checked={photoApprovalCheckIn}
              onCheckedChange={setPhotoApprovalCheckIn}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
