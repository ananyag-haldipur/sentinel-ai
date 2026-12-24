import React from 'react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-[14px] bg-raised border border-border text-ink text-[13px] font-medium shadow-xl flex items-center gap-2.5">
      <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};
