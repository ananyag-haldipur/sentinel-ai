import React from 'react';
import { ChevronRight } from 'lucide-react';

interface ListRowProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onClick?: () => void;
  showChevron?: boolean;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  icon,
  title,
  subtitle,
  trailing,
  onClick,
  showChevron = Boolean(onClick),
  className = '',
}) => {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
        onClick ? 'hover:bg-raised/60 active:bg-raised cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && <div className="shrink-0 text-ink-2">{icon}</div>}
        <div className="min-w-0 flex-1">
          <div className="text-[15px] leading-[20px] font-medium text-ink truncate">
            {title}
          </div>
          {subtitle && (
            <div className="text-[13px] leading-[18px] text-ink-3 truncate mt-0.5">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {trailing && <div className="text-[13px] font-medium text-ink-2">{trailing}</div>}
        {showChevron && <ChevronRight className="w-4 h-4 text-ink-3" />}
      </div>
    </Component>
  );
};
