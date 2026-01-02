'use client';

import { useState } from 'react';

export function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative my-6">
      <button
        onClick={copyToClipboard}
        className="absolute right-2 top-2 z-10 rounded-md border border-border bg-white px-2 py-1 text-xs text-fg opacity-0 transition-opacity hover:bg-surface group-hover:opacity-100"
        aria-label="Copy code"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
      <pre className="overflow-x-auto rounded-md border border-border bg-surface p-4">
        <code className={`language-${language || 'text'}`}>{code}</code>
      </pre>
    </div>
  );
}

