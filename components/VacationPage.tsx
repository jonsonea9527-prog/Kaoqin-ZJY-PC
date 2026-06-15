/**
 * 假期 - 顶部导航栏独立模块入口
 * 位置：顶部导航 → 假期
 */
import { VacationMainModule } from './vacation';

export default function VacationPage() {
  return (
    <div className="h-full w-full flex flex-col">
      <VacationMainModule 
        mode="standalone"
        showBreadcrumb={true}
        initialPage="leave-rules"
        showSidebar={true}
        showPageBackButton={false}
      />
    </div>
  );
}