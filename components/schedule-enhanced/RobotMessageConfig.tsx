import React, { useState, useRef, useCallback } from 'react';
import { X, Plus, Bold, Link, Info, Trash2, Users, UserPlus } from 'lucide-react';
import { InsertVariablePanel, VariableItem } from './InsertVariablePanel';

// 人员选择 tag
interface PersonTag {
  id: string;
  name: string;
  type: 'person' | 'group';
}

// 按钮项
interface ButtonItem {
  id: string;
  title: string;
  actionUrl: string;
}

// 人员选择器组件
function PersonPicker({
  label,
  placeholder,
  hint,
  tags,
  onAddTag,
  onRemoveTag,
  showGroupIcon,
}: {
  label: string;
  placeholder: string;
  hint?: string;
  tags: PersonTag[];
  onAddTag: () => void;
  onRemoveTag: (id: string) => void;
  showGroupIcon?: boolean;
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
        {label}
      </label>
      <div
        className="flex items-center border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] transition-all"
        style={{ borderRadius: '5px', minHeight: '36px', padding: '4px 8px', gap: '4px', flexWrap: 'wrap' }}
      >
        {/* 已选标签 */}
        {tags.map(tag => (
          <span
            key={tag.id}
            className="flex items-center gap-1 bg-[#F0F2F5] rounded px-2"
            style={{ height: '24px', fontSize: '12px', color: '#1F2329' }}
          >
            {tag.name}
            <button
              onClick={() => onRemoveTag(tag.id)}
              className="hover:opacity-70 transition-opacity"
            >
              <X className="w-3 h-3 text-gray-400" />
            </button>
          </span>
        ))}
        {/* 输入区域 */}
        <input
          type="text"
          readOnly
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 border-none outline-none bg-transparent"
          style={{ fontSize: '13px', color: '#333', height: '28px', minWidth: '80px' }}
        />
        {/* 右侧图标 */}
        <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
          {/* 人员/群组图标 */}
          <button
            onClick={onAddTag}
            className="p-0.5 hover:opacity-70 transition-opacity"
          >
            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
              <path
                d="M768 533.333a42.667 42.667 0 0142.56 39.467l.107 3.2v128h128a42.667 42.667 0 013.2 85.227l-3.2.106h-128v128a42.667 42.667 0 01-85.227 3.2l-.107-3.2v-128h-128a42.667 42.667 0 01-3.2-85.226l3.2-.107h128V576A42.667 42.667 0 01768 533.333zM512 576a42.667 42.667 0 110 85.333c-218.901 0-341.333 66.006-341.333 149.334 0 29.269 14.122 41.621 43.733 42.602l3.947.064h336.32a42.667 42.667 0 013.2 85.227l-3.2.107h-336.32c-75.584 0-133.014-45.291-133.014-128 0-117.12 109.376-198.4 288.854-225.11l16-2.218A962.304 962.304 0 01512 576zm0-512c129.6 0 234.667 105.067 234.667 234.667S641.6 533.333 512 533.333 277.333 428.267 277.333 298.667 382.4 64 512 64zm0 85.333A149.333 149.333 0 10512 448a149.333 149.333 0 000-298.667z"
                fill="#8C8C8C"
              />
            </svg>
          </button>
          {/* 蓝色加号 */}
          <button
            onClick={onAddTag}
            className="hover:opacity-70 transition-opacity"
          >
            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
              <path
                d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zm0 131.883A42.667 42.667 0 01554.667 320v149.333H704a42.667 42.667 0 110 85.334H554.645L554.667 704a42.667 42.667 0 11-85.334 0l-.021-149.333H320a42.667 42.667 0 110-85.334h149.333V320A42.667 42.667 0 01512 277.333z"
                fill="#0089FF"
              />
            </svg>
          </button>
          {/* 群组选择图标（可选） */}
          {showGroupIcon && (
            <button
              onClick={onAddTag}
              className="p-0.5 hover:opacity-70 transition-opacity"
            >
              <svg width="16" height="16" viewBox="0 0 1024 1024" fill="#8C8C8C">
                <path d="M362.666667 298.666667c0 130.133333 104.533333 234.666667 234.666666 234.666666s234.666667-104.533333 234.666667-234.666666S727.466667 64 597.333333 64 362.666667 168.533333 362.666667 298.666667z m85.333333 0c0-83.2 66.133333-149.333333 149.333333-149.333334s149.333333 66.133333 149.333334 149.333334-66.133333 149.333333-149.333334 149.333333-149.333333-66.133333-149.333333-149.333333z m61.866667 367.146666a42.666667 42.666667 0 0 0 0-85.333333v-0.064l-0.682667 0.064a42.837333 42.837333 0 0 0-8.32 0.96c-63.573333 7.616-119.04 23.36-163.797333 47.893333-68.266667 36.266667-123.733333 98.133333-123.733334 181.333334 0 25.6 6.4 64 36.266667 93.866666 29.866667 29.866667 68.266667 34.133333 91.733333 34.133334h168.533334a42.666667 42.666667 0 0 0 0-85.333334H341.333333c-27.733333 0-42.666667-12.8-42.666666-42.666666 0-69.546667 74.56-127.189333 211.2-144.213334v-0.64zM618.666667 693.333333a42.666667 42.666667 0 1 0 0 85.333334h106.666666V896a42.666667 42.666667 0 1 0 85.333334 0v-117.333333h106.666666a42.666667 42.666667 0 1 0 0-85.333334h-106.666666V597.333333a42.666667 42.666667 0 1 0-85.333334 0v96h-106.666666zM200.533333 507.733333c-38.4-42.666667-59.733333-98.133333-64-151.466666-6.4-76.8 21.333333-160 83.2-206.933334 19.2-14.933333 44.8-10.666667 59.733334 8.533334 14.933333 19.2 10.666667 44.8-8.533334 59.733333-34.133333 25.6-55.466667 78.933333-51.2 134.4 4.266667 55.466667 32 106.666667 87.466667 136.533333 17.066667 8.533333 25.6 25.6 21.333333 44.8-2.133333 17.066667-17.066667 32-34.133333 34.133334-106.666667 17.066667-206.933333 125.866667-187.733333 273.066666 2.133333 23.466667-12.8 44.8-36.266667 46.933334-23.466667 2.133333-44.8-12.8-46.933333-36.266667-21.333333-162.133333 64-288 177.066666-343.466667z" />
              </svg>
            </button>
          )}
        </div>
      </div>
      {/* 提示文字 */}
      {hint && (
        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
          {hint}
        </div>
      )}
    </div>
  );
}

// 群组选择器
function GroupPicker({
  label,
  placeholder,
  tags,
  onAddTag,
  onRemoveTag,
}: {
  label: string;
  placeholder: string;
  tags: PersonTag[];
  onAddTag: () => void;
  onRemoveTag: (id: string) => void;
}) {
  return (
    <div style={{ marginBottom: '4px' }}>
      <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
        {label}
      </label>
      <div
        className="flex items-center border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] transition-all"
        style={{ borderRadius: '5px', minHeight: '36px', padding: '4px 8px', gap: '4px', flexWrap: 'wrap' }}
      >
        {tags.map(tag => (
          <span
            key={tag.id}
            className="flex items-center gap-1 bg-[#F0F2F5] rounded px-2"
            style={{ height: '24px', fontSize: '12px', color: '#1F2329' }}
          >
            {tag.name}
            <button
              onClick={() => onRemoveTag(tag.id)}
              className="hover:opacity-70 transition-opacity"
            >
              <X className="w-3 h-3 text-gray-400" />
            </button>
          </span>
        ))}
        <input
          type="text"
          readOnly
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 border-none outline-none bg-transparent"
          style={{ fontSize: '13px', color: '#333', height: '28px', minWidth: '80px' }}
        />
        <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
          {/* 群聊图标 */}
          <button
            onClick={onAddTag}
            className="p-0.5 hover:opacity-70 transition-opacity"
          >
            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
              <path
                d="M768 533.333a42.667 42.667 0 0142.56 39.467l.107 3.2v128h128a42.667 42.667 0 013.2 85.227l-3.2.106h-128v128a42.667 42.667 0 01-85.227 3.2l-.107-3.2v-128h-128a42.667 42.667 0 01-3.2-85.226l3.2-.107h128V576A42.667 42.667 0 01768 533.333zM512 576a42.667 42.667 0 110 85.333c-218.901 0-341.333 66.006-341.333 149.334 0 29.269 14.122 41.621 43.733 42.602l3.947.064h336.32a42.667 42.667 0 013.2 85.227l-3.2.107h-336.32c-75.584 0-133.014-45.291-133.014-128 0-117.12 109.376-198.4 288.854-225.11l16-2.218A962.304 962.304 0 01512 576zm0-512c129.6 0 234.667 105.067 234.667 234.667S641.6 533.333 512 533.333 277.333 428.267 277.333 298.667 382.4 64 512 64zm0 85.333A149.333 149.333 0 10512 448a149.333 149.333 0 000-298.667z"
                fill="#8C8C8C"
              />
            </svg>
          </button>
          {/* 蓝色加号 */}
          <button
            onClick={onAddTag}
            className="hover:opacity-70 transition-opacity"
          >
            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
              <path
                d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zm0 131.883A42.667 42.667 0 01554.667 320v149.333H704a42.667 42.667 0 110 85.334H554.645L554.667 704a42.667 42.667 0 11-85.334 0l-.021-149.333H320a42.667 42.667 0 110-85.334h149.333V320A42.667 42.667 0 01512 277.333z"
                fill="#0089FF"
              />
            </svg>
          </button>
        </div>
      </div>
      {/* 提示信息 */}
      <div
        className="flex items-start gap-1.5 mt-2"
        style={{ fontSize: '12px', color: '#8C8C8C', lineHeight: '18px' }}
      >
        <svg
          className="flex-shrink-0 mt-0.5"
          width="14"
          height="14"
          viewBox="0 0 1024 1024"
          fill="#8C8C8C"
        >
          <path d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zM512 640a42.667 42.667 0 110 85.333A42.667 42.667 0 01512 640zm6.677-341.333a42.667 42.667 0 0142.518 46.464l-20.16 225.642a29.163 29.163 0 01-58.07 0l-20.16-225.642a42.667 42.667 0 0138.72-46.294l1.899-.128 15.253-.042z" />
        </svg>
        <span>
          启用流程时，将自动添加「自动化通知」至群聊。请确保您在该群组有管理权限，否则将发送失败
        </span>
      </div>
    </div>
  );
}

// 富文本输入框（带工具栏：加粗、链接、插入变量）
function RichTextEditor({
  label,
  required,
  value,
  onChange,
  placeholder,
  hint,
  onInsertVariable,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  hint?: React.ReactNode;
  onInsertVariable: () => void;
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
        {required && <span style={{ color: '#FF4D4F', marginRight: '2px' }}>*</span>}
        {label}
      </label>
      <div
        className="border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus-within:border-[#1890FF] focus-within:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] transition-all"
        style={{ borderRadius: '5px', overflow: 'hidden' }}
      >
        {/* 工具栏 */}
        <div
          className="flex items-center gap-0.5 border-b border-[#F0F0F0]"
          style={{ padding: '6px 10px' }}
        >
          <button
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="加粗"
          >
            <Bold className="w-4 h-4 text-gray-500" />
          </button>
          <button
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="链接"
          >
            <Link className="w-4 h-4 text-gray-500" />
          </button>
          <div className="flex-1" />
          {/* 插入变量按钮 */}
          <button
            onClick={onInsertVariable}
            className="hover:opacity-70 transition-opacity"
          >
            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
              <path
                d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zm0 131.883A42.667 42.667 0 01554.667 320v149.333H704a42.667 42.667 0 110 85.334H554.645L554.667 704a42.667 42.667 0 11-85.334 0l-.021-149.333H320a42.667 42.667 0 110-85.334h149.333V320A42.667 42.667 0 01512 277.333z"
                fill="#0089FF"
              />
            </svg>
          </button>
        </div>
        {/* 文本区域 */}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || '请输入'}
          className="w-full resize-none outline-none"
          style={{
            padding: '10px 12px',
            fontSize: '13px',
            color: '#333',
            minHeight: '120px',
            border: 'none',
            lineHeight: '20px',
          }}
        />
      </div>
      {/* 提示 */}
      {hint && (
        <div style={{ fontSize: '12px', color: '#999', marginTop: '6px' }}>
          {hint}
        </div>
      )}
    </div>
  );
}

// 标题输入框（带插入变量按钮）
function TitleInput({
  label,
  value,
  onChange,
  placeholder,
  onInsertVariable,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  onInsertVariable: () => void;
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || '请输入'}
          className="w-full h-9 pl-3 pr-8 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:shadow-[0_0_0_2px_rgba(24,144,255,0.2)] focus:outline-none transition-all"
          style={{ borderRadius: '5px', fontSize: '13px' }}
        />
        <button
          onClick={onInsertVariable}
          className="absolute right-2 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
        >
          <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none">
            <path
              d="M512 64c247.424 0 448 200.576 448 448S759.424 960 512 960 64 759.424 64 512 264.576 64 512 64zm0 81.45c-202.453 0-366.55 164.118-366.55 366.55 0 202.453 164.118 366.55 366.55 366.55 202.453 0 366.55-164.118 366.55-366.55 0-202.453-164.118-366.55-366.55-366.55zm0 131.883A42.667 42.667 0 01554.667 320v149.333H704a42.667 42.667 0 110 85.334H554.645L554.667 704a42.667 42.667 0 11-85.334 0l-.021-149.333H320a42.667 42.667 0 110-85.334h149.333V320A42.667 42.667 0 01512 277.333z"
              fill="#0089FF"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

export interface RobotMessageConfigData {
  recipients: PersonTag[];
  groups: PersonTag[];
  visibleScope: PersonTag[];
  title: string;
  content: string;
  buttons: ButtonItem[];
}

interface RobotMessageConfigProps {
  onInsertVariable: (target: 'title' | 'content') => void;
  config: RobotMessageConfigData;
  onChange: (config: RobotMessageConfigData) => void;
}

export function RobotMessageConfig({ onInsertVariable, config, onChange }: RobotMessageConfigProps) {
  const MAX_BUTTONS = 5;

  const addButton = () => {
    if (config.buttons.length >= MAX_BUTTONS) return;
    onChange({
      ...config,
      buttons: [
        ...config.buttons,
        { id: `btn_${Date.now()}`, title: '', actionUrl: '' },
      ],
    });
  };

  const removeButton = (id: string) => {
    onChange({
      ...config,
      buttons: config.buttons.filter(b => b.id !== id),
    });
  };

  const updateButton = (id: string, field: 'title' | 'actionUrl', value: string) => {
    onChange({
      ...config,
      buttons: config.buttons.map(b => b.id === id ? { ...b, [field]: value } : b),
    });
  };

  // 模拟添加人员（实际应弹出选人弹窗）
  const addRecipient = () => {
    const mockPerson: PersonTag = {
      id: `p_${Date.now()}`,
      name: `成员${config.recipients.length + 1}`,
      type: 'person',
    };
    onChange({ ...config, recipients: [...config.recipients, mockPerson] });
  };

  const removeRecipient = (id: string) => {
    onChange({ ...config, recipients: config.recipients.filter(r => r.id !== id) });
  };

  const addGroup = () => {
    const mockGroup: PersonTag = {
      id: `g_${Date.now()}`,
      name: `群组${config.groups.length + 1}`,
      type: 'group',
    };
    onChange({ ...config, groups: [...config.groups, mockGroup] });
  };

  const removeGroup = (id: string) => {
    onChange({ ...config, groups: config.groups.filter(g => g.id !== id) });
  };

  const addVisiblePerson = () => {
    const mockPerson: PersonTag = {
      id: `v_${Date.now()}`,
      name: `成员${config.visibleScope.length + 1}`,
      type: 'person',
    };
    onChange({ ...config, visibleScope: [...config.visibleScope, mockPerson] });
  };

  const removeVisiblePerson = (id: string) => {
    onChange({ ...config, visibleScope: config.visibleScope.filter(v => v.id !== id) });
  };

  return (
    <div>
      {/* 接收人 */}
      <PersonPicker
        label="接收人"
        placeholder="选择人员"
        hint="仅支持引用组织内人员"
        tags={config.recipients}
        onAddTag={addRecipient}
        onRemoveTag={removeRecipient}
        showGroupIcon
      />

      {/* 接收群组 */}
      <GroupPicker
        label="接收群组"
        placeholder="选择群组"
        tags={config.groups}
        onAddTag={addGroup}
        onRemoveTag={removeGroup}
      />

      <div style={{ height: '16px' }} />

      {/* 群内可见范围 */}
      <PersonPicker
        label="群内可见范围"
        placeholder="选择人员"
        hint="仅支持引用组织内人员"
        tags={config.visibleScope}
        onAddTag={addVisiblePerson}
        onRemoveTag={removeVisiblePerson}
        showGroupIcon
      />

      {/* 标题 */}
      <TitleInput
        label="标题"
        value={config.title}
        onChange={(val) => onChange({ ...config, title: val })}
        placeholder="请输入"
        onInsertVariable={() => onInsertVariable('title')}
      />

      {/* 内容 */}
      <RichTextEditor
        label="内容"
        required
        value={config.content}
        onChange={(val) => onChange({ ...config, content: val })}
        placeholder="请输入"
        hint={
          <span>
            支持Markdown语法，
            <a
              href="https://open.dingtalk.com/document/orgapp/markdown-variable-new"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#0089FF' }}
              className="hover:underline"
            >
              查看文档
            </a>
          </span>
        }
        onInsertVariable={() => onInsertVariable('content')}
      />

      {/* 按钮列表 */}
      <div>
        <label style={{ fontSize: '13px', color: '#1F2329', display: 'block', marginBottom: '8px' }}>
          按钮列表
        </label>

        {/* 已添加的按钮 */}
        {config.buttons.map((btn, idx) => (
          <div
            key={btn.id}
            className="border border-[#E8E8E8] rounded mb-2"
            style={{ borderRadius: '5px', padding: '12px' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span style={{ fontSize: '12px', color: '#999' }}>按钮 {idx + 1}</span>
              <button
                onClick={() => removeButton(btn.id)}
                className="p-0.5 hover:bg-gray-100 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
            <input
              type="text"
              value={btn.title}
              onChange={(e) => updateButton(btn.id, 'title', e.target.value)}
              placeholder="按钮标题"
              className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all mb-2"
              style={{ borderRadius: '4px', fontSize: '12px' }}
            />
            <input
              type="text"
              value={btn.actionUrl}
              onChange={(e) => updateButton(btn.id, 'actionUrl', e.target.value)}
              placeholder="跳转链接"
              className="w-full h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:border-[#1890FF] focus:border-[#1890FF] focus:outline-none transition-all"
              style={{ borderRadius: '4px', fontSize: '12px' }}
            />
          </div>
        ))}

        {/* 添加按钮 */}
        <button
          onClick={addButton}
          className="flex items-center gap-1.5 h-8 px-3 border border-[#D9D9D9] rounded bg-white hover:bg-gray-50 transition-colors"
          style={{
            borderRadius: '5px',
            fontSize: '13px',
            color: config.buttons.length >= MAX_BUTTONS ? '#BFBFBF' : '#1F2329',
            borderStyle: 'dashed',
          }}
          disabled={config.buttons.length >= MAX_BUTTONS}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>添加按钮({config.buttons.length}/{MAX_BUTTONS})</span>
        </button>
      </div>
    </div>
  );
}
