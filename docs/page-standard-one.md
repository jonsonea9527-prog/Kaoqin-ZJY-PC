# 页面标准一规范

## 概述
本文档定义了钉钉风格考勤系统中"页面标准一"的UI规范，旨在实现像素级还原和统一的用户体验。

## 标题栏规范
- **高度**：48px
- **左右内边距**：24px
- **背景色**：白色 (#FFFFFF)
- **下边框**：1px solid #E5E5E5 (border-gray-200)
- **元素间距**：4px
- **标题文字**：
  - 字号：16px
  - 字重：bold (font-bold)
  - 颜色：#333333
- **返回按钮**：使用 ArrowLeft 图标，尺寸 20x20px

## Tab栏规范（新增）
- **容器样式**：
  - 高度：49px
  - 背景色：白色 (#FFFFFF)
  - 下边框：1px solid #E5E5E5 (border-gray-200)
  - 右侧内边距：24px (pr-6)
  - **无左侧内边距**（第一个Tab按钮从最左边开始）
  - 布局：flex 横向排列

- **Tab按钮样式**：
  - 左右内边距：16px (px-4)
  - 高度：继承容器高度 (h-full)
  - 字号：14px (text-sm)
  - 垂直居中对齐：flex items-center
  - 相对定位：relative（用于底部指示器）

- **Tab按钮状态**：
  - **激活状态**：
    - 文字颜色：#0089FF (text-blue-600)
    - 底部指示器：2px高度，#0089FF背景色
    - 指示器位置：absolute bottom-0 left-0 right-0
  
  - **未激活状态**：
    - 文字颜色：#666666 (text-gray-600)
    - Hover效果：#333333 (hover:text-gray-900)
    - 无底部指示器

- **代码示例**：
```tsx
<div className="bg-white border-b border-gray-200 flex pr-6 h-[49px] items-center">
  <button
    onClick={() => setActiveTab('tab1')}
    className={`px-4 h-full text-sm relative flex items-center ${
      activeTab === 'tab1'
        ? 'text-blue-600'
        : 'text-gray-600 hover:text-gray-900'
    }`}
  >
    标签名称
    {activeTab === 'tab1' && (
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
    )}
  </button>
</div>
```

## 筛选栏规范
- **距离标题栏/Tab栏**：20px (paddingTop)
- **距离表格**：13px
- **高度**：32px
- **左右内边距**：24px
- **按钮样式**：
  - 主按钮：#0089FF 背景，白色文字，圆角5px
  - 次按钮：白色背景，灰色边框，圆角5px
  - 高度：32px
  - 字号：14px

## 表格规范
- **外边框**：无外边框（移除 border 类）
- **左右内边距**：24px
- **表头样式**：
  - 背景色：#F8F8F9
  - 文字大小：14px
  - 文字颜色：#999999（灰色）
  - 字重：normal（非粗体）
- **表格内容**：
  - 文字大小：14px (text-sm)
  - 文字颜色：#333333、#666666 等
- **表格边框**：行间分隔线 1px solid #F0F0F0 (border-gray-100)
- **行 Hover 效果**：hover:bg-gray-50
- **单元格内边距**：px-4 py-3
- **垂直对齐**：verticalAlign: 'middle'

## 分页器规范
- **布局顺序**：
  1. "共X项" 文本
  2. 每页条数选择器
  3. 翻页按钮（上一页/下一页）
  4. 页码显示
- **高度**：56px
- **边框**：顶部 1px solid #E5E5E5

## 容器尺寸
- **标准宽度**：1748px（组件宽度）
- **响应式**：flex布局，根据父容器自适应

## 间距标准
- 标题栏元素间距：4px
- 标题栏到筛选栏/Tab栏：20px
- 筛选栏到表格：13px
- 页面左右内边距：24px

## 颜色规范
- **主色调**：#0089FF（按钮、链接、激活状态）
- **文字颜色**：
  - 主文字：#333333
  - 次文字：#666666
  - 辅助文字：#999999
- **边框颜色**：#E5E5E5、#F0F0F0
- **背景色**：
  - 页面背景：#FFFFFF
  - 表头背景：#F8F8F9
  - Hover背景：#F9F9F9

## 应用页面
以下页面已应用"页面标准一"规范：
- 调度记录查询 (DispatchRecordQuery.tsx)
- 班次管理 (ShiftManagement.tsx)
- 考勤组管理 (AttendanceGroupManagement.tsx)
- 综合工时制 (ComprehensiveWorkingHours.tsx)
- 排班设置 (ScheduleSettings.tsx)
- 小组织管理 (SmallOrganizationManagement.tsx)