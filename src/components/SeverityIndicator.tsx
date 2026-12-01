import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import type { SeverityLevel } from '../types/drugInteraction.ts';

interface SeverityIndicatorProps {
  severity: SeverityLevel;
}

export function SeverityIndicator({ severity }: SeverityIndicatorProps) {
  if (severity === 'Nghiêm trọng') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 whitespace-nowrap shrink-0">
        <AlertOctagon className="h-3.5 w-3.5 text-rose-600 shrink-0" aria-hidden="true" />
        <span>Nghiêm trọng</span>
      </span>
    );
  }

  if (severity === 'Trung bình') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Trung bình</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 whitespace-nowrap shrink-0">
      <Info className="h-3.5 w-3.5 text-teal-600 shrink-0" aria-hidden="true" />
      <span>Nhẹ</span>
    </span>
  );
}
