'use client';

import { ReactNode } from 'react';

type CalloutType = 'info' | 'warning' | 'error' | 'success';

const styles: Record<CalloutType, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-900',
  warning: 'border-accent bg-accent/10 text-amber-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  success: 'border-green-200 bg-green-50 text-green-900',
};

const icons: Record<CalloutType, string> = {
  info: 'ℹ️',
  warning: '⚠️',
  error: '❌',
  success: '✓',
};

export function Callout({
  type = 'info',
  children,
}: {
  type?: CalloutType;
  children: ReactNode;
}) {
  return (
    <div className={`my-6 rounded-md border p-4 ${styles[type]}`}>
      <div className="flex">
        <span className="mr-3 flex-shrink-0 text-lg">{icons[type]}</span>
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}

