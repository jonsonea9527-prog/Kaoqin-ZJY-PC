import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../ui/button';

interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorAlert({ 
  title = '出错了',
  message, 
  onRetry, 
  onDismiss 
}: ErrorAlertProps) {
  return (
    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm text-foreground mb-1">{title}</h4>
          <p className="text-sm text-muted-foreground">{message}</p>
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="mt-3"
            >
              重试
            </Button>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted"
            aria-label="关闭错误提示"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
