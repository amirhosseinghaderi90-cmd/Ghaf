import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export function ErrorState({ title = 'خطایی رخ داد', text, onRetry, action }: { title?: string; text?: string; onRetry?: () => void; action?: ReactNode }) {
  return (
    <div className="state card" role="alert">
      <div className="state-icon danger"><AlertCircle size={32} strokeWidth={1.8} /></div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {onRetry && <button className="btn btn-outline btn-sm" onClick={onRetry}>تلاش دوباره</button>}
      {action}
    </div>
  );
}
