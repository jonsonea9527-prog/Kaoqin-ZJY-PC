# 表格查询页面布局规范文档

## 📋 文档概述

本文档基于**换班记录查询页面**的开发经验总结，提供了一套完整的表格查询页面布局规范和最佳实践。适用于需要实现带筛选、表格、分页功能的查询页面。

**创建日期**: 2026-01-14  
**参考页面**: `/components/schedule-enhanced/ShiftChangeRecordQuery.tsx`  
**核心痛点**: 表格宽度布局、横向滚动、固定列、对齐问题

---

## 🎯 整体布局结构

### 布局层次图

```
┌─────────────────────────────────────────────────────────────┐
│ 【模块A】页面标题栏（固定高度48px）                            │
├─────────────────────────────────────────────────────────────┤
│ 【模块B】可滚动内容区域（flex-1，自适应剩余高度）               │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 【模块C】筛选条件和操作按钮区                              │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │ 【模块D】表格区域（支持横向滚动）                          │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │ 【模块E】分页器区域                                        │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 模块抽象定义

### 【模块A】页面标题栏 - `HeaderBar`

**职责**: 显示页面标题和返回按钮，固定在页面顶部

**规格定义**:
```typescript
interface HeaderBarSpec {
  高度: '48px';
  背景色: 'white';
  边框: '底部1px灰色边框';
  左侧内边距: '24px';
  右侧内边距: '24px';
}
```

**代码模板**:
```tsx
{/* 【模块A】页面标题栏 */}
<div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
  <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
    <ArrowLeft className="w-5 h-5 text-gray-600" />
  </button>
  <h1 className="text-xl font-bold text-[#333333]">页面标题</h1>
</div>
```

---

### 【模块B】可滚动内容区域 - `ScrollableContainer`

**职责**: 容纳所有可滚动内容，处理垂直滚动，禁止横向滚动

**规格定义**:
```typescript
interface ScrollableContainerSpec {
  布局: 'flex-1 relative';
  最小宽度: '0';
  宽度: '100%';
  溢出处理: 'hidden';
  
  内部滚动区: {
    定位: 'absolute inset-0';
    垂直滚动: 'auto';
    横向滚动: 'hidden'; // ⚠️ 关键：禁止横向滚动
  };
  
  内容容器: {
    顶部内边距: '20px';
    底部内边距: '80px';
    元素间距: 'space-y-2 (8px)';
    盒模型: 'border-box';
    宽度: '100%';
    最小宽度: '0';
  };
}
```

**代码模板**:
```tsx
{/* 【模块B】可滚动内容区域 */}
<div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
  <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
    <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
      {/* 内容放这里 */}
    </div>
  </div>
</div>
```

**❗ 关键要点**:
- 外层设置 `overflow: 'hidden'` 防止出现双滚动条
- 内层只允许 `overflowY: 'auto'`，严格禁止 `overflowX`
- 底部padding要足够大（80px）确保最后内容可见

---

### 【模块C】筛选条件和操作按钮区 - `FilterAndActions`

**职责**: 提供数据筛选和操作功能

**规格定义**:
```typescript
interface FilterAndActionsSpec {
  外层容器: {
    左右外边距: '24px'; // 与窗口边缘距离
  };
  
  布局: 'flex justify-between';
  
  左侧区域: {
    类型: '主要操作按钮';
    示例: ['导出Excel', '新增', '批量操作'];
  };
  
  右侧区域: {
    类型: '筛选组件';
    元素间距: '12px (gap-3)';
    示例: ['日期选择器', '搜索框', '下拉筛选'];
  };
}
```

**子模块C1: 主操作按钮 - `PrimaryActionButton`**

```typescript
interface PrimaryActionButtonSpec {
  尺寸: {
    内边距: 'px-4 py-1.5';
    高度: '自适应';
    圆角: '5px';
  };
  
  颜色: {
    背景色: '#0089FF';
    悬浮背景色: '#0070DD';
    文字颜色: 'white';
  };
  
  字体: {
    大小: '14px (text-sm)';
  };
}
```

**代码示例**:
```tsx
{/* 主操作按钮 */}
<button 
  className="px-4 py-1.5 text-white text-sm rounded" 
  style={{ borderRadius: '5px', backgroundColor: '#0089FF' }} 
  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} 
  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
  onClick={handleAction}
>
  <span>Excel导出</span>
</button>
```

**子模块C2: 搜索框 - `SearchInput`**

```typescript
interface SearchInputSpec {
  尺寸: {
    宽度: '260px';
    高度: '32px';
  };
  
  结构: {
    边框: '1px solid #D9D9D9';
    圆角: '5px';
    内部布局: 'flex';
  };
  
  输入框: {
    占位符: '请输入姓名';
    字体大小: '12px';
    内边距: 'px-3';
  };
  
  搜索按钮: {
    宽度: '46px';
    左边框: '1px solid #D9D9D9';
    图标: 'Search 16x16';
    图标颜色: '#9CA3AF (text-gray-400)';
  };
}
```

**代码示例**:
```tsx
{/* 搜索框 */}
<div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
  <input
    type="text"
    placeholder="请输入姓名"
    value={searchValue}
    onChange={(e) => setSearchValue(e.target.value)}
    className="flex-1 px-3 text-sm outline-none"
    style={{ fontSize: '12px' }}
  />
  <button 
    className="flex items-center justify-center hover:bg-gray-50 transition-colors"
    style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
    onClick={handleSearch}
  >
    <Search className="w-4 h-4 text-gray-400" />
  </button>
</div>
```

**完整模块C代码模板**:
```tsx
{/* 【模块C】筛选条件和操作按钮 */}
<div style={{ marginLeft: '24px', marginRight: '24px' }}>
  <div className="flex items-center justify-between">
    {/* 左侧：主操作按钮 */}
    <button 
      className="px-4 py-1.5 text-white text-sm rounded" 
      style={{ borderRadius: '5px', backgroundColor: '#0089FF' }} 
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} 
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
      onClick={handleExport}
    >
      <span>Excel导出</span>
    </button>

    {/* 右侧：筛选组件 */}
    <div className="flex items-center gap-3">
      {/* 日期选择器 */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">日期：</span>
        <div style={{ width: '350px' }}>
          <DateRangePicker {...dateProps} />
        </div>
      </div>

      {/* 搜索框 */}
      <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
        <input
          type="text"
          placeholder="请输入姓名"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="flex-1 px-3 text-sm outline-none"
          style={{ fontSize: '12px' }}
        />
        <button 
          className="flex items-center justify-center hover:bg-gray-50 transition-colors"
          style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
          onClick={handleSearch}
        >
          <Search className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    </div>
  </div>
</div>
```

---

### 【模块D】表格区域 - `DataTable` ⭐⭐⭐

**职责**: 展示数据表格，支持横向滚动和固定列

> ⚠️ **这是最复杂也最容易出问题的模块，需要特别注意布局规范！**

#### D.1 表格容器层级结构

```
外层容器（paddingLeft/Right: 24px）
  └─ 表格边框容器（border + rounded + overflow-x-auto）
       └─ <table>（width: max-content）
            ├─ <colgroup>（定义列宽）
            ├─ <thead>（表头）
            └─ <tbody>（数据行）
```

#### D.2 表格规格定义

```typescript
interface DataTableSpec {
  // 外层容器规格
  外层容器: {
    左内边距: '24px'; // 距离窗口左侧
    右内边距: '24px'; // 距离窗口右侧
    盒模型: 'border-box';
    宽度: '100%';
    最小宽度: '0'; // ⚠️ 关键：允许收缩
  };
  
  // 表格边框容器规格
  表格边框容器: {
    边框: '1px solid #E5E7EB (border-gray-200)';
    圆角: 'rounded';
    定位: 'relative';
    横向溢出: 'overflow-x-auto'; // ⚠️ 关键：允许横向滚动
    垂直溢出: 'overflow-y-auto';
    宽度: '100%';
    盒模型: 'border-box';
  };
  
  // 表格本体规格
  表格本体: {
    边框折叠: 'border-collapse';
    宽度: 'max-content'; // ⚠️ 关键：内容撑开宽度
    最小宽度: 'auto';
    表格布局: 'auto';
  };
  
  // 列宽定义规格
  列宽定义: {
    方法: 'colgroup + col';
    宽度值: '固定px值（如100px、120px）';
    注意: '所有列必须显式指定宽度';
  };
  
  // 单元格规格
  单元格: {
    表头高度: '50px';
    数据行内边距: 'px-4 py-3';
    文字对齐: 'text-center';
    字体大小: '14px (text-sm)';
    表头背景: '#F6F6F6';
    表头文字颜色: '#707273';
    数据文字颜色: '#374151 (text-gray-700)';
    字体粗细: 'font-normal';
  };
  
  // 固定列规格（如果需要）
  固定列: {
    定位: 'sticky left-0';
    层级: 'z-10';
    背景色: '必须设置（表头: #F6F6F6, 数据行: white）';
    宽度控制: '必须与colgroup保持一致';
  };
}
```

#### D.3 表格宽度布局核心原理 ⚡

**问题根源**: 表格需要横向滚动时，必须正确处理容器宽度和表格宽度的关系

**解决方案**:

```
1️⃣ 外层容器（paddingLeft/Right: 24px）
   - 宽度: 100%（占满可滚动内容区域）
   - 最小宽度: 0（允许收缩，这是关键！）
   - 盒模型: border-box
   
2️⃣ 表格边框容器
   - 宽度: 100%（占满外层容器减去padding后的空间）
   - overflow-x: auto（允许横向滚动）
   - overflow-y: auto（允许垂直滚动）
   
3️⃣ 表格本体
   - 宽度: max-content（由内容撑开，不受父容器限制）
   - 通过colgroup精确定义每列宽度
```

**关键要点**:
- ✅ 外层容器必须设置 `minWidth: 0`，否则flex布局会阻止收缩
- ✅ 表格必须设置 `width: 'max-content'`，让内容决定宽度
- ✅ 每列必须通过 `<col>` 显式定义宽度
- ✅ 单元格的 `width/minWidth/maxWidth` 必须与 `<col>` 保持一致
- ❌ 不要在外层容器设置 `overflow-x: auto`，否则会出现双滚动条

#### D.4 固定列实现方案

**适用场景**: 当表格横向滚动时，需要某些列（如姓名、ID）始终可见

**实现规格**:

```typescript
interface StickyColumnSpec {
  定位方式: 'position: sticky';
  固定位置: 'left: 0'; // 固定在左侧
  层级: 'z-index: 10'; // 高于普通单元格
  
  背景色要求: {
    表头: '#F6F6F6'; // 必须设置，否则滚动时会透视
    数据行: 'white'; // 必须设置
  };
  
  宽度一致性: '必须与对应的<col>宽度完全一致';
}
```

**代码示例**:
```tsx
{/* 表头固定列 */}
<th 
  className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" 
  style={{ 
    width: '100px', 
    minWidth: '100px', 
    maxWidth: '100px', 
    height: '50px', 
    color: '#707273', 
    backgroundColor: '#F6F6F6' // ⚠️ 必须设置背景色
  }}
>
  申请人
</th>

{/* 数据行固定列 */}
<td 
  className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" 
  style={{ 
    width: '100px', 
    minWidth: '100px', 
    maxWidth: '100px' 
  }}
>
  {record.applicant}
</td>
```

#### D.5 完整表格代码模板

```tsx
{/* 【模块D】表格区域 */}
<div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
  <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box' }}>
    <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
      {/* 列宽定义 */}
      <colgroup>
        {/* 固定列 */}
        <col style={{ width: '100px' }} />
        {/* 非固定列 */}
        <col style={{ width: '120px' }} />
        <col style={{ width: '160px' }} />
        <col style={{ width: '140px' }} />
        {/* ...更多列 */}
      </colgroup>
      
      {/* 表头 */}
      <thead style={{ backgroundColor: '#F6F6F6' }}>
        <tr className="border-b border-gray-200">
          {/* 固定列表头 */}
          <th 
            className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" 
            style={{ 
              width: '100px', 
              minWidth: '100px', 
              maxWidth: '100px', 
              height: '50px', 
              color: '#707273', 
              backgroundColor: '#F6F6F6' 
            }}
          >
            姓名
          </th>
          
          {/* 普通列表头 */}
          <th 
            className="px-4 text-center text-sm whitespace-nowrap font-normal" 
            style={{ 
              width: '120px', 
              minWidth: '120px', 
              maxWidth: '120px', 
              height: '50px', 
              color: '#707273', 
              backgroundColor: '#F6F6F6' 
            }}
          >
            工号
          </th>
          
          {/* ...更多表头 */}
        </tr>
      </thead>
      
      {/* 数据行 */}
      <tbody>
        {data.map((record) => (
          <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
            {/* 固定列数据 */}
            <td 
              className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" 
              style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}
            >
              {record.name}
            </td>
            
            {/* 普通列数据 */}
            <td 
              className="px-4 py-3 text-center text-sm text-gray-700" 
              style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}
            >
              {record.employeeId}
            </td>
            
            {/* ...更多数据列 */}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
```

#### D.6 表格列宽规划建议

**常见列类型宽度参考**:

| 列类型 | 推荐宽度 | 说明 |
|--------|----------|------|
| 姓名 | 100px | 中文姓名通常2-4字 |
| 工号 | 100-120px | 字母数字混合 |
| 手机号 | 120px | 11位数字 |
| 日期（年月日） | 120px | 格式：2025-01-14 |
| 日期时间 | 160px | 格式：2025-01-14 10:30:25 |
| 短文本（状态等） | 100px | 如"已完成"、"进行中" |
| 中等文本 | 140-160px | 如"调换自己的班次" |
| 长文本（班次名称等） | 180-200px | 如"长白班：09:00-18:00" |
| 操作列 | 80-120px | 包含1-2个操作按钮 |

**总宽度计算**:
- 13列示例: 100 + 120 + 160 + 140 + 100 + 120 + 180 + 100 + 120 + 180 + 100 + 100 + 100 = **1620px**
- 如果总宽度超过可视区域（约1272px），会自动出现横向滚动条

---

### 【模块E】分页器区域 - `PaginationBar`

**职责**: 提供分页功能，显示记录总数、页面大小选择、翻页按钮

#### E.1 分页器规格定义

```typescript
interface PaginationBarSpec {
  // 外层容器规格
  外层容器: {
    左内边距: '24px'; // 与表格左侧对齐
    右内边距: '24px'; // 与表格右侧对齐
    盒模型: 'border-box';
    宽度: '100%';
    最小宽度: '0';
  };
  
  // 分页组件容器规格
  分页组件容器: {
    上内边距: '12px'; // 与表格的间距
    下内边距: '50px'; // 底部留白
    左右内边距: '0'; // ⚠️ 关键：不设置左右padding
    布局: 'flex items-center justify-end';
    元素间距: '16px (gap-4)';
  };
  
  // 记录总数显示
  记录总数: {
    字体大小: '14px (text-sm)';
    颜色: '#666666';
    格式: '共 X 条记录';
  };
  
  // 每页条数选择器
  每页条数选择器: {
    高度: '32px (h-8)';
    内边距: 'px-3 pr-8';
    边框: '1px solid #DCDFE6';
    圆角: 'rounded';
    字体大小: '14px (text-sm)';
    颜色: '#666666';
    背景: 'white';
    下拉图标: '内嵌SVG箭头';
    选项: [10, 20, 50, 100];
  };
  
  // 翻页按钮
  翻页按钮: {
    尺寸: '32x32px (w-8 h-8)';
    圆角: 'rounded';
    边框: '1px solid #DCDFE6';
    
    状态样式: {
      正常: {
        背景: 'white';
        颜色: '#666666';
        边框: '#DCDFE6';
      };
      禁用: {
        背景: 'white';
        颜色: '#CCCCCC';
        边框: '#DCDFE6';
        鼠标: 'not-allowed';
      };
      当前页: {
        背景: '#0089FF';
        颜色: 'white';
        边框: '#0089FF';
      };
    };
    
    图标: 'ChevronLeft / ChevronRight 16x16';
  };
}
```

#### E.2 对齐规范 ⭐

**关键要求**: 分页器右侧必须与表格外框右侧精确对齐

**实现原理**:
```
窗口宽度
├─ 24px（外层容器左padding）
├─ 表格宽度（可滚动）
├─ 24px（外层容器右padding）← 距离窗口右侧24px
└─ 窗口右边缘

分页器容器
├─ 24px（外层容器左padding）
├─ 分页内容（右对齐）
│   └─ 右箭头（最右侧元素）
├─ 0px（分页组件右padding）← 关键：不设置padding
├─ 24px（外层容器右padding）← 距离窗口右侧24px
└─ 窗口右边缘
```

**要点**:
- ✅ 外层容器设置 `paddingLeft: '24px', paddingRight: '24px'`
- ✅ 分页组件容器设置 `pr-[0px]`（或不设置右padding）
- ✅ 分页组件使用 `justify-end` 右对齐
- ✅ 这样右箭头就能与表格外框右侧精确对齐

#### E.3 完整分页器代码模板

**外层容器**:
```tsx
{/* 【模块E】分页器区域 */}
<div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
  <div>
    <Pagination
      totalRecords={totalRecords}
      currentPage={currentPage}
      pageSize={pageSize}
      onPageChange={setCurrentPage}
      onPageSizeChange={setPageSize}
    />
  </div>
</div>
```

**分页组件 (Pagination.tsx)**:
```tsx
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  totalRecords,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalRecords / pageSize);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  return (
    <div className="pt-[12px] pb-[50px] flex items-center justify-end gap-4 border-b-0 pr-[0px] pl-[0px]">
      {/* 总记录数 */}
      <div className="text-sm" style={{ color: '#666666' }}>
        共 {totalRecords} 条记录
      </div>

      {/* 每页条数选择器 */}
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="h-8 px-3 pr-8 rounded border border-[#DCDFE6] text-sm cursor-pointer appearance-none bg-white focus:outline-none focus:border-[#0189FF]"
        style={{ 
          color: '#666666',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666666' d='M6 8L2 4h8z'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 0.5rem center',
          backgroundSize: '12px'
        }}
      >
        <option value={10}>10条/页</option>
        <option value={20}>20条/页</option>
        <option value={50}>50条/页</option>
        <option value={100}>100条/页</option>
      </select>

      {/* 翻页控件 */}
      <div className="flex items-center gap-2">
        {/* 左翻页按钮 */}
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 1}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed border"
          style={{ 
            color: currentPage === 1 ? "#CCCCCC" : "#666666",
            borderColor: "#DCDFE6",
            backgroundColor: "#FFFFFF"
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* 当前页码 */}
        <button
          className="w-8 h-8 rounded flex items-center justify-center text-sm font-normal"
          style={{ 
            borderColor: "#0089FF",
            backgroundColor: "#0089FF",
            color: "#FFFFFF"
          }}
        >
          {currentPage}
        </button>

        {/* 右翻页按钮 */}
        <button
          onClick={handleNextPage}
          disabled={currentPage >= totalPages}
          className="w-8 h-8 rounded flex items-center justify-center text-sm transition-colors disabled:cursor-not-allowed border"
          style={{ 
            color: currentPage >= totalPages ? "#CCCCCC" : "#666666",
            borderColor: "#DCDFE6",
            backgroundColor: "#FFFFFF"
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
```

---

## 📏 间距和对齐规范

### 全局间距标准

```typescript
interface SpacingStandards {
  // 与窗口边缘的距离
  窗口左右边距: '24px';
  
  // 模块之间的垂直间距
  模块间距: {
    筛选区与表格: '8px (space-y-2)';
    表格与分页器: '8px (space-y-2)';
  };
  
  // 内容区域的内边距
  内容区: {
    顶部: '20px';
    底部: '80px'; // 确保最后内容可见并留白
  };
  
  // 组件内部间距
  组件内部: {
    按钮间距: '12px (gap-3)';
    分页器元素间距: '16px (gap-4)';
    翻页按钮间距: '8px (gap-2)';
  };
}
```

### 对齐规范

```typescript
interface AlignmentStandards {
  // 水平对齐
  水平对齐: {
    筛选区左右边距: '24px';
    表格左右边距: '24px';
    分页器左右边距: '24px';
    规则: '所有模块左右边距必须保持一致';
  };
  
  // 右侧对齐
  右侧对齐关键点: {
    表格外框右侧: '距离窗口24px';
    分页器右箭头: '距离窗口24px';
    规则: '分页器右侧必须与表格外框右侧精确对齐';
  };
}
```

---

## 🎨 颜色规范

```typescript
interface ColorStandards {
  // 主色调
  主色: {
    品牌蓝: '#0089FF';
    悬浮蓝: '#0070DD';
    高亮蓝: '#0189FF';
  };
  
  // 文字颜色
  文字: {
    标题: '#333333';
    正文: '#374151 (text-gray-700)';
    辅助文字: '#666666';
    表头文字: '#707273';
    占位符: '#9CA3AF (text-gray-400)';
  };
  
  // 背景颜色
  背景: {
    页面背景: 'white';
    表头背景: '#F6F6F6';
    行悬浮背景: '#F9FAFB (hover:bg-gray-50)';
  };
  
  // 边框颜色
  边框: {
    默认边框: '#E5E7EB (border-gray-200)';
    浅色边框: '#F3F4F6 (border-gray-100)';
    输入框边框: '#D9D9D9';
    分页器边框: '#DCDFE6';
  };
  
  // 状态颜色
  状态: {
    禁用文字: '#CCCCCC';
  };
}
```

---

## ⚠️ 常见问题和解决方案

### 问题1: 表格出现双滚动条

**症状**: 页面和表格同时出现横向滚动条

**原因**: 
- 外层容器设置了 `overflow-x: auto`
- 表格容器也设置了 `overflow-x: auto`

**解决方案**:
```tsx
// ❌ 错误做法
<div style={{ overflowY: 'auto', overflowX: 'auto' }}> {/* 外层 */}
  <div className="overflow-x-auto"> {/* 表格容器 */}
    <table>...</table>
  </div>
</div>

// ✅ 正确做法
<div style={{ overflowY: 'auto', overflowX: 'hidden' }}> {/* 外层禁止横向滚动 */}
  <div className="overflow-x-auto"> {/* 只在表格容器允许横向滚动 */}
    <table>...</table>
  </div>
</div>
```

---

### 问题2: 表格宽度被压缩，无法横向滚动

**症状**: 表格列宽被压缩，内容换行或被截断

**原因**:
- 表格设置了 `width: 100%`
- 外层容器没有设置 `minWidth: 0`
- 没有使用 `width: max-content`

**解决方案**:
```tsx
// ❌ 错误做法
<div style={{ width: '100%' }}> {/* 缺少 minWidth: 0 */}
  <div className="overflow-x-auto">
    <table style={{ width: '100%' }}> {/* 应该是 max-content */}
      ...
    </table>
  </div>
</div>

// ✅ 正确做法
<div style={{ width: '100%', minWidth: 0 }}> {/* 允许收缩 */}
  <div className="overflow-x-auto">
    <table style={{ width: 'max-content' }}> {/* 内容撑开 */}
      ...
    </table>
  </div>
</div>
```

---

### 问题3: 固定列在滚动时出现"透视"效果

**症状**: 横向滚动时，固定列后面的内容透过固定列可见

**原因**: 固定列没有设置背景色

**解决方案**:
```tsx
// ❌ 错误做法
<th className="sticky left-0 z-10">
  姓名
</th>

// ✅ 正确做法
<th 
  className="sticky left-0 z-10" 
  style={{ backgroundColor: '#F6F6F6' }} // 必须设置背景色
>
  姓名
</th>

<td 
  className="sticky left-0 z-10 bg-white" // 数据行也要设置
>
  张三
</td>
```

---

### 问题4: 分页器没有与表格右侧对齐

**症状**: 分页器的右箭头与表格右边框有偏移

**原因**: 
- 分页器容器设置了右padding
- 或者外层容器的padding不一致

**解决方案**:
```tsx
// ❌ 错误做法
<div style={{ paddingLeft: '24px', paddingRight: '8px' }}> {/* 不一致 */}
  <Pagination /> {/* 组件内部有 pr-4 */}
</div>

// ✅ 正确做法
<div style={{ paddingLeft: '24px', paddingRight: '24px' }}> {/* 与表格一致 */}
  <Pagination /> {/* 组件内部 pr-[0px] */}
</div>

// Pagination组件内部
<div className="pr-[0px] pl-[0px] flex justify-end"> {/* 不设置左右padding */}
  ...右箭头
</div>
```

---

### 问题5: 页面底部内容被遮挡

**症状**: 滚动到底部时，最后一行内容看不全或贴边

**原因**: 底部padding不足

**解决方案**:
```tsx
// ❌ 错误做法
<div style={{ paddingBottom: '20px' }}> {/* 太小 */}
  ...
</div>

// ✅ 正确做法
<div style={{ paddingBottom: '80px' }}> {/* 足够大 */}
  ...
</div>
```

---

### 问题6: 表格列宽不一致或不生效

**症状**: 设置了列宽，但显示时宽度不对

**原因**: 
- 没有使用 `colgroup` 定义列宽
- 或者 `th/td` 的宽度与 `col` 不一致

**解决方案**:
```tsx
// ❌ 错误做法
<table>
  <thead>
    <tr>
      <th style={{ width: '100px' }}>姓名</th> {/* 仅靠th设置不够 */}
    </tr>
  </thead>
</table>

// ✅ 正确做法
<table>
  <colgroup>
    <col style={{ width: '100px' }} /> {/* 先在colgroup定义 */}
  </colgroup>
  <thead>
    <tr>
      <th style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
        {/* th/td的宽度与col保持一致 */}
        姓名
      </th>
    </tr>
  </thead>
</table>
```

---

## 🚀 快速开始模板

### 完整页面代码框架

```tsx
import { ArrowLeft, Search } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from './shared/Pagination';

interface YourPageProps {
  onBack: () => void;
}

export function YourQueryPage({ onBack }: YourPageProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchValue, setSearchValue] = useState('');

  // 你的数据和逻辑
  const data = []; // 你的数据
  const totalRecords = data.length;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 【模块A】页面标题栏 */}
      <div className="bg-white border-b border-gray-200 px-6 flex items-center flex-shrink-0 h-[48px]">
        <button onClick={onBack} className="mr-2 p-1 rounded cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-[#333333]">页面标题</h1>
      </div>

      {/* 【模块B】可滚动内容区域 */}
      <div className="flex-1 relative" style={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
        <div className="absolute inset-0" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="space-y-2" style={{ paddingTop: '20px', paddingBottom: '80px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
            
            {/* 【模块C】筛选条件和操作按钮 */}
            <div style={{ marginLeft: '24px', marginRight: '24px' }}>
              <div className="flex items-center justify-between">
                {/* 左侧：操作按钮 */}
                <button 
                  className="px-4 py-1.5 text-white text-sm rounded" 
                  style={{ borderRadius: '5px', backgroundColor: '#0089FF' }} 
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0070DD'} 
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0089FF'}
                >
                  <span>主操作</span>
                </button>

                {/* 右侧：筛选 */}
                <div className="flex items-center gap-3">
                  {/* 搜索框 */}
                  <div className="flex items-center border border-gray-300 rounded" style={{ borderRadius: '5px', width: '260px', height: '32px' }}>
                    <input
                      type="text"
                      placeholder="请输入关键词"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      className="flex-1 px-3 text-sm outline-none"
                      style={{ fontSize: '12px' }}
                    />
                    <button 
                      className="flex items-center justify-center hover:bg-gray-50 transition-colors"
                      style={{ width: '46px', height: '100%', borderLeft: '1px solid #D9D9D9' }}
                    >
                      <Search className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 【模块D】表格 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div className="border border-gray-200 rounded relative overflow-x-auto overflow-y-auto" style={{ width: '100%', boxSizing: 'border-box' }}>
                <table className="border-collapse" style={{ width: 'max-content', minWidth: 'auto', tableLayout: 'auto' }}>
                  <colgroup>
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '120px' }} />
                    {/* 更多列定义 */}
                  </colgroup>
                  <thead style={{ backgroundColor: '#F6F6F6' }}>
                    <tr className="border-b border-gray-200">
                      <th 
                        className="px-4 text-center text-sm sticky left-0 z-10 whitespace-nowrap font-normal" 
                        style={{ width: '100px', minWidth: '100px', maxWidth: '100px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        列1
                      </th>
                      <th 
                        className="px-4 text-center text-sm whitespace-nowrap font-normal" 
                        style={{ width: '120px', minWidth: '120px', maxWidth: '120px', height: '50px', color: '#707273', backgroundColor: '#F6F6F6' }}
                      >
                        列2
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((record) => (
                      <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 text-center text-sm text-gray-700 sticky left-0 bg-white z-10" style={{ width: '100px', minWidth: '100px', maxWidth: '100px' }}>
                          {record.col1}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ width: '120px', minWidth: '120px', maxWidth: '120px' }}>
                          {record.col2}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 【模块E】分页 */}
            <div style={{ paddingLeft: '24px', paddingRight: '24px', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>
              <div>
                <Pagination
                  totalRecords={totalRecords}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 📋 开发检查清单

在开发类似页面时，请按以下清单逐项检查：

### 布局结构
- [ ] 使用了正确的三层结构（外层flex、中层relative、内层absolute滚动）
- [ ] 外层容器设置了 `flex flex-col h-full`
- [ ] 可滚动区域设置了 `flex-1 relative`
- [ ] 滚动容器只允许垂直滚动（`overflowY: auto, overflowX: hidden`）

### 表格布局
- [ ] 外层容器设置了 `minWidth: 0`
- [ ] 表格设置了 `width: max-content`
- [ ] 使用 `colgroup` 定义了所有列宽
- [ ] 每个 `th/td` 的宽度与对应 `col` 一致
- [ ] 表格容器设置了 `overflow-x-auto`

### 固定列（如果需要）
- [ ] 使用了 `sticky left-0 z-10`
- [ ] 表头固定列设置了背景色 `#F6F6F6`
- [ ] 数据行固定列设置了背景色 `white`
- [ ] 固定列宽度与 `col` 定义一致

### 间距和对齐
- [ ] 所有模块左右边距都是 `24px`
- [ ] 模块间距使用 `space-y-2` (8px)
- [ ] 底部padding至少 `80px`
- [ ] 分页器右侧与表格外框右侧对齐

### 分页器
- [ ] 外层容器padding与表格一致（24px）
- [ ] 分页组件内部不设置左右padding（`pr-[0px] pl-[0px]`）
- [ ] 使用 `justify-end` 右对齐
- [ ] 右箭头是最右侧的元素

### 颜色和样式
- [ ] 使用了规范的颜色值（`#0089FF`、`#666666` 等）
- [ ] 表头背景色 `#F6F6F6`
- [ ] 行悬浮效果 `hover:bg-gray-50`
- [ ] 边框颜色 `border-gray-200`

---

## 💡 最佳实践建议

1. **优先使用 inline style 处理关键布局属性**
   - 对于 `minWidth`、`boxSizing`、`overflow` 等关键属性，使用 inline style 更明确
   - Tailwind类用于通用样式（如颜色、间距等）

2. **表格列宽一次性规划好**
   - 开发前先计算好所有列的宽度
   - 确保总宽度不超过设计稿要求
   - 预留足够空间给长文本列

3. **移动端适配考虑**
   - 如果需要支持移动端，考虑使用响应式表格或卡片布局
   - 横向滚动在移动端体验不佳

4. **性能优化**
   - 大数据量时使用虚拟滚动（react-window等）
   - 固定列不要过多（建议最多2列）
   - 避免在表格单元格中使用复杂组件

5. **可访问性**
   - 为表格添加合适的 `aria-label`
   - 确保键盘导航可用
   - 禁用按钮要有明确的视觉反馈

---

## 🔧 调试技巧

### 查看滚动容器
```tsx
// 临时添加边框查看容器层级
<div style={{ border: '2px solid red' }}> {/* 外层 */}
  <div style={{ border: '2px solid blue' }}> {/* 滚动层 */}
    <div style={{ border: '2px solid green' }}> {/* 表格容器 */}
      <table>...</table>
    </div>
  </div>
</div>
```

### 检查对齐问题
```tsx
// 临时添加背景色查看对齐
<div style={{ backgroundColor: 'rgba(255, 0, 0, 0.1)' }}> {/* 表格外层 */}
  ...
</div>
<div style={{ backgroundColor: 'rgba(0, 255, 0, 0.1)' }}> {/* 分页器外层 */}
  ...
</div>
```

### 检查宽度计算
```javascript
// 在浏览器控制台执行
const cols = document.querySelectorAll('col');
let total = 0;
cols.forEach(col => {
  const width = parseInt(col.style.width);
  console.log(width);
  total += width;
});
console.log('总宽度:', total);
```

---

## 📚 相关资源

- **参考页面**: `/components/schedule-enhanced/ShiftChangeRecordQuery.tsx`
- **分页组件**: `/components/schedule-enhanced/shared/Pagination.tsx`
- **日期选择器**: `/components/schedule-enhanced/DateRangePicker.tsx`

---

## 📝 更新日志

**v1.0.0 - 2026-01-14**
- 初始版本发布
- 基于换班记录查询页面开发经验总结
- 包含完整的模块抽象和代码模板
- 添加常见问题解决方案和调试技巧

---

## 🤝 贡献

如果你在使用过程中发现问题或有改进建议，请：
1. 更新本文档
2. 添加新的常见问题和解决方案
3. 补充更多的代码示例

---

**文档维护者**: 开发团队  
**最后更新**: 2026-01-14
