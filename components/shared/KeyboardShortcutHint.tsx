import { useState } from 'react';
import { Keyboard, X } from 'lucide-react';

interface Shortcut {
  keys: string[];
  description: string;
}

interface KeyboardShortcutHintProps {
  shortcuts: Shortcut[];
}

export function KeyboardShortcutHint({ shortcuts }: KeyboardShortcutHintProps) {
  const [isVisible, setIsVisible] = useState(false);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 w-10 h-10 rounded-full bg-background border border-border shadow-lg flex items-center justify-center hover:bg-muted transition-colors"
        aria-label="显示快捷键提示"
      >
        <Keyboard className="w-5 h-5 text-muted-foreground" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-background border border-border rounded-lg shadow-xl p-4 max-w-xs z-50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm text-foreground flex items-center gap-2">
          <Keyboard className="w-4 h-4" />
          快捷键
        </h4>
        <button
          onClick={() => setIsVisible(false)}
          className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted"
          aria-label="关闭快捷键提示"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-2">
        {shortcuts.map((shortcut, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{shortcut.description}</span>
            <div className="flex items-center gap-1">
              {shortcut.keys.map((key, keyIndex) => (
                <span key={keyIndex} className="flex items-center gap-1">
                  {keyIndex > 0 && <span className="text-muted-foreground">+</span>}
                  <kbd className="px-1.5 py-0.5 bg-muted rounded text-foreground border border-border">
                    {key}
                  </kbd>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
