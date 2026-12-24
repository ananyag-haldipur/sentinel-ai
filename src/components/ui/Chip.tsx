import React from 'react';

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: 'neutral' | 'low' | 'moderate' | 'high' | 'accent';
}

export const Chip: React.FC<ChipProps> = ({
  active = false,
  tone = 'neutral',
  className = '',
  children,
  ...props
}) => {
  const toneStyles = {
    neutral: active
      ? 'bg-accent text-white border-accent'
      : 'bg-surface text-ink-2 border-border hover:text-ink',
    accent: 'bg-accent/15 text-accent border-accent/40',
    low: active
      ? 'bg-risk-low text-white border-risk-low'
      : 'bg-risk-low/12 text-risk-low border-risk-low/30',
    moderate: active
      ? 'bg-risk-mod text-white border-risk-mod'
      : 'bg-risk-mod/12 text-risk-mod border-risk-mod/30',
    high: active
      ? 'bg-risk-high text-white border-risk-high'
      : 'bg-risk-high/12 text-risk-high border-risk-high/30',
  };

  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-[12px] text-[13px] font-semibold border whitespace-nowrap transition-transform duration-100 active:scale-[0.97] cursor-pointer ${toneStyles[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
