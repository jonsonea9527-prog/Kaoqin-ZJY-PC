import { useEffect } from 'react';

interface ShortcutOptions {
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  enabled?: boolean;
}

export function useKeyboardShortcut(
  key: string,
  callback: () => void,
  options: ShortcutOptions = {}
) {
  const { ctrl, shift, alt, meta, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // 忽略在输入框、文本域等元素中的快捷键
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // 除非是 Escape 键，总是允许
        if (key.toLowerCase() !== 'escape') {
          return;
        }
      }

      if (
        event.key.toLowerCase() === key.toLowerCase() &&
        event.ctrlKey === (ctrl || false) &&
        event.shiftKey === (shift || false) &&
        event.altKey === (alt || false) &&
        event.metaKey === (meta || false)
      ) {
        event.preventDefault();
        callback();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [key, callback, ctrl, shift, alt, meta, enabled]);
}

// 快捷键组合
export function useKeyboardShortcuts(
  shortcuts: Array<{
    key: string;
    callback: () => void;
    options?: ShortcutOptions;
  }>
) {
  shortcuts.forEach(({ key, callback, options }) => {
    useKeyboardShortcut(key, callback, options);
  });
}
