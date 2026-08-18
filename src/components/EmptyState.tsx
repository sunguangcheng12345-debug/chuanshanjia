import React from 'react';
import { Sparkles, PlusCircle } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  onPopulateData?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = '内容为空',
  description,
  actionText,
  onAction,
  onPopulateData,
}) => {
  return (
    <div className="py-20 flex flex-col items-center justify-center text-center select-none">
      {/* Exact inbox tray icon style matching screenshots */}
      <div className="relative w-20 h-20 mb-3 text-slate-300 flex items-center justify-center">
        <svg
          viewBox="0 0 64 64"
          className="w-16 h-16 fill-none stroke-current stroke-[2.2] stroke-linecap-round stroke-linejoin-round text-slate-300"
        >
          {/* Top folder/paper outline */}
          <path d="M20 18h24v10H20z" className="stroke-slate-300 fill-slate-50/50" />
          <path d="M26 23h12" className="stroke-slate-300 stroke-[2]" />
          {/* Tray body with notch */}
          <path
            d="M12 28h12l4 6h12l4-6h12v22a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V28z"
            className="stroke-slate-300 fill-slate-50/30"
          />
          {/* Tray bottom line */}
          <line x1="20" y1="46" x2="44" y2="46" className="stroke-slate-200 stroke-[2]" />
        </svg>
      </div>

      <p className="text-[14px] text-slate-400 font-normal tracking-wide">{title}</p>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-sm">{description}</p>}

      <div className="flex items-center gap-3 mt-4">
        {actionText && onAction && (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#f04142] hover:bg-[#d93839] text-white text-xs font-medium rounded transition-colors shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {actionText}
          </button>
        )}

        {onPopulateData && (
          <button
            onClick={onPopulateData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors border border-slate-200 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            载入演示数据体验
          </button>
        )}
      </div>
    </div>
  );
};
