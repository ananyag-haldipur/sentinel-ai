import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'sos' | 'outline';
  size?: 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition-transform duration-100 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none';

  const sizes = {
    md: 'min-h-[48px] px-4 py-2.5 text-[15px] leading-[20px]',
    lg: 'min-h-[56px] px-5 py-3.5 text-[16px] leading-[20px]',
  };

  const variants = {
    primary: 'bg-accent text-white dark:text-[#0E1222] hover:opacity-95 shadow-xs',
    secondary: 'bg-raised text-ink border border-border hover:opacity-90',
    outline: 'bg-transparent text-ink border border-border hover:bg-raised/60',
    ghost: 'bg-transparent text-ink-2 hover:text-ink hover:bg-raised/50',
    sos: 'bg-sos text-white hover:opacity-95 shadow-md',
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
