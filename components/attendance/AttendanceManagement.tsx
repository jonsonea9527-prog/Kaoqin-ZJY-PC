/**
 * 考勤系统主入口组件
 * 包含三个标签页：假勤分析、考勤组管理、考勤规则管理
 */

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AttendanceAnalysis } from './core/AttendanceAnalysis';
import { AttendanceGroupManagement } from './core/AttendanceGroupManagement';
import { AttendanceRuleManagement } from './core/AttendanceRuleManagement';

export function AttendanceManagement() {
  const [activeTab, setActiveTab] = useState('analysis');

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 to-blue-50">
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="h-full flex flex-col"
      >
        {/* 顶部标签页导航 */}
        <div className="border-b bg-white/80 backdrop-blur-sm px-6 flex-shrink-0 shadow-sm">
          <TabsList className="h-14 bg-transparent">
            <TabsTrigger 
              value="analysis"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-blue-500 data-[state=active]:text-white"
            >
              假勤分析
            </TabsTrigger>
            <TabsTrigger 
              value="groups"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-blue-500 data-[state=active]:text-white"
            >
              考勤组管理
            </TabsTrigger>
            <TabsTrigger 
              value="rules"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-blue-500 data-[state=active]:text-white"
            >
              考勤规则管理
            </TabsTrigger>
          </TabsList>
        </div>

        {/* 标签页内容区域 */}
        <div className="flex-1 overflow-hidden">
          <TabsContent value="analysis" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
            <AttendanceAnalysis />
          </TabsContent>

          <TabsContent value="groups" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
            <AttendanceGroupManagement />
          </TabsContent>

          <TabsContent value="rules" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
            <AttendanceRuleManagement />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
