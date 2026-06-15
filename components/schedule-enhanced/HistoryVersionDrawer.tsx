import React, { useState } from 'react';
import { X } from 'lucide-react';

export interface VersionEntry {
  id: string;
  name: string;
  savedAt: string; // e.g. "11:01:40"
  isEditing: boolean;
}

interface HistoryVersionDrawerProps {
  onClose: () => void;
  versions: VersionEntry[];
  lastSavedTime: string;
  onRename: (id: string, newName: string) => void;
  onSave: () => void;
}

export function HistoryVersionDrawer({ onClose, versions, lastSavedTime, onRename, onSave }: HistoryVersionDrawerProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleStartRename = (version: VersionEntry) => {
    setRenamingId(version.id);
    setRenameValue(version.name);
  };

  const handleConfirmRename = () => {
    if (renamingId && renameValue.trim()) {
      onRename(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <>
      {/* 遮罩层 - 透明 */}
      <div
        className="fixed inset-0 z-[100]"
        style={{ backgroundColor: 'rgba(0,0,0,0)' }}
        onClick={onClose}
      />

      {/* 侧边栏 */}
      <div
        className="w-[490px] bg-white border-l border-gray-200 absolute right-0 top-0 bottom-0 z-[101]"
        style={{ borderRadius: '5px', display: 'flex', flexDirection: 'column' }}
      >
        {/* 面板头部 */}
        <div
          className="flex items-center justify-between"
          style={{ height: '44px', minHeight: '44px', padding: '0 16px', flexShrink: 0 }}
        >
          <span style={{ fontSize: '14px', color: '#1F2329', fontWeight: 700 }}>
            历史版本
          </span>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 面板内容 - 时间线 */}
        <div
          style={{
            flex: '1 1 0%',
            overflow: 'auto',
            padding: '20px 16px 24px 16px',
            minHeight: 0,
          }}
        >
          {/* Timeline */}
          <div style={{ position: 'relative' }}>
            {versions.map((version, index) => {
              const isLast = index === versions.length - 1;
              const isHovered = hoveredId === version.id;
              return (
                <div
                  key={version.id}
                  style={{
                    position: 'relative',
                    paddingLeft: '20px',
                    paddingBottom: isLast ? '0' : '24px',
                  }}
                >
                  {/* 竖线 */}
                  {!isLast && (
                    <div
                      style={{
                        position: 'absolute',
                        left: '5px',
                        top: '12px',
                        bottom: '0',
                        width: '1px',
                        backgroundColor: '#E5E6EB',
                      }}
                    />
                  )}

                  {/* 圆点 - 空心橙色圆环 */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '0',
                      top: '5px',
                      width: '11px',
                      height: '11px',
                      borderRadius: '50%',
                      border: '2px solid orange',
                      backgroundColor: '#fff',
                    }}
                  />

                  {/* 内容 */}
                  <div
                    onMouseEnter={() => setHoveredId(version.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="transition-colors rounded"
                    style={{
                      padding: '8px',
                      marginLeft: '-4px',
                      backgroundColor: isHovered ? '#EAECED' : 'transparent',
                    }}
                  >
                    {/* 第一行：标签 + 重命名 */}
                    <div className="flex items-center justify-between" style={{ marginBottom: '8px' }}>
                      <div className="flex items-center gap-2">
                        {version.isEditing && (
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0 8px',
                              height: '22px',
                              lineHeight: '22px',
                              fontSize: '12px',
                              color: '#D46B08',
                              backgroundColor: '#FFF7E6',
                              borderRadius: '2px',
                              border: '1px solid #FFD591',
                            }}
                          >
                            编辑中
                          </span>
                        )}
                      </div>
                      {isHovered && renamingId !== version.id && (
                        <button
                          className="hover:opacity-80 transition-opacity"
                          style={{
                            fontSize: '14px',
                            color: '#0089FF',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                          onClick={() => handleStartRename(version)}
                        >
                          重命名
                        </button>
                      )}
                    </div>

                    {/* 版本名称 */}
                    {renamingId === version.id ? (
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={handleConfirmRename}
                        onKeyDown={(e) => e.key === 'Enter' && handleConfirmRename()}
                        className="outline-none"
                        style={{
                          fontSize: '14px',
                          color: '#1F2329',
                          fontWeight: 500,
                          width: '100%',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          border: '1px solid #0089FF',
                          marginBottom: '4px',
                        }}
                        autoFocus
                      />
                    ) : (
                      <div style={{ fontSize: '14px', color: '#1F2329', fontWeight: 500, marginBottom: '4px' }}>
                        {version.name}
                      </div>
                    )}

                    {/* 保存时间 */}
                    <div style={{ fontSize: '13px', color: '#86909C' }}>
                      草稿保存于 {version.savedAt}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}