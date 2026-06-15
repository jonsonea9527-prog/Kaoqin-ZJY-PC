import { LeaveTooltipPortal } from './leave-tooltip-portal';

interface LeaveInfoTooltipProps {
  /**
   * 提示类型
   * - 'non-full-day': 非全天请假到岗、离岗需打卡
   * - 'time-range': 打卡时间范围
   */
  type: 'non-full-day' | 'time-range';
}

/**
 * 请假规则信息提示组件
 * 
 * 设计规范：
 * - 白底黑字悬浮窗
 * - 宽度：560px
 * - 内边距：16px
 * - 圆角：8px
 * - 支持黑色标题、灰色正文、加粗文本
 */
export function LeaveInfoTooltip({ type }: LeaveInfoTooltipProps) {
  const getContent = () => {
    if (type === 'non-full-day') {
      return (
        <div className="text-sm">
          <div className="text-gray-900 mb-2">
            非全天请假有三种情况，以上班时间09:00-18:00为例
          </div>
          <div className="text-gray-500 space-y-1">
            <div>情况1：若09:00-10:00请假，则10:00前需打上班卡;</div>
            <div>情况2：若17:00-18:00请假，则17:00后需打下班卡;</div>
            <div>情况3：若10:00-11:00请假，则10:00后需打下班卡，11:00前需打上班卡;</div>
            <div>若未打卡或迟到、早退会记录为出勤异常。</div>
          </div>
        </div>
      );
    }
    
    // time-range
    return (
      <div className="text-sm">
        <div className="text-gray-900 font-bold mb-2">
          请假开始、结束时间都在一个班次内的情况，可设置假期的打卡时间范围，避免上下班的打卡冲突
        </div>
        <div className="text-gray-500">
          例：上班时间是09:00-18:00，若10:00-11:00请假，请假的打卡时间范围为请假前后30分钟，则09:30之前为上班卡，09:30-11:30为请假的下班和上班卡，11:30之后为下班卡
        </div>
      </div>
    );
  };

  return (
    <LeaveTooltipPortal content={getContent()}>
      <svg 
        t="1768894416119" 
        className="icon" 
        viewBox="0 0 1024 1024" 
        version="1.1" 
        xmlns="http://www.w3.org/2000/svg" 
        width="16" 
        height="16"
      >
        <path 
          d="M513.8 97.1C284.5 97.1 98 283.6 98 512.9s186.5 415.8 415.8 415.8 415.8-186.5 415.8-415.8S743 97.1 513.8 97.1z m0 792.9c-207.9 0-377.1-169.2-377.1-377.1 0-207.9 169.2-377.1 377.1-377.1 207.9 0 377.1 169.2 377.1 377.1 0 207.9-169.2 377.1-377.1 377.1z m70.5-245.3c-20.5-5.1-38.7 68.3-70.3 57.7-3-1.1-2.7-0.7-5-2.5 9.7-104.9 52.5-198.4 72.8-301.1h-5c-42 14.8-104.8 8.9-145.6 25.1v12.5c60.7-1.2 44.9 35.8 32.6 80.3-15.2 55-42.9 123.8-47.7 173.2-4.8 49.3 25.7 67.9 55.2 67.7 41.7-0.2 76.9-41.1 95.4-65.2 4.7-6.2 38.1-42.6 17.6-47.7z m-23.7-401.3c-28.4 0-51.3 23-51.3 51.4s23 51.3 51.3 51.3c28.3 0 51.3-23 51.3-51.3 0-28.4-23-51.4-51.3-51.4z" 
          fill="#9CA3AF"
        />
      </svg>
    </LeaveTooltipPortal>
  );
}
