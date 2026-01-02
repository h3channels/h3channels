'use client';

import React from 'react';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import { Callout } from './Callout';

// Define components outside to ensure stable reference
const mdxComponents = {
  pre: (props: any) => {
    return React.createElement('pre', { className: 'overflow-x-auto rounded-md border border-border bg-surface p-4 my-6', ...props });
  },
  code: (props: any) => {
    const { className, ...rest } = props;
    // Check if it's a code block (has language class) or inline code
    if (className && /language-/.test(className)) {
      return React.createElement('code', { className, ...rest });
    }
    // Inline code
    return React.createElement('code', { className: 'bg-surface px-1.5 py-0.5 rounded text-sm font-mono', ...rest });
  },
  Callout: Callout,
  h1: (props: any) => React.createElement('h1', { className: 'text-4xl font-semibold text-fg mb-4 mt-8', id: props.id, ...props }),
  h2: (props: any) => React.createElement('h2', { className: 'text-2xl font-semibold text-fg mb-4 mt-12', id: props.id, ...props }),
  h3: (props: any) => React.createElement('h3', { className: 'text-xl font-semibold text-fg mb-3 mt-8', id: props.id, ...props }),
  p: (props: any) => React.createElement('p', { className: 'text-muted leading-7 my-4', ...props }),
  ul: (props: any) => React.createElement('ul', { className: 'list-disc list-inside my-4 space-y-2', ...props }),
  ol: (props: any) => React.createElement('ol', { className: 'list-decimal list-inside my-4 space-y-2', ...props }),
  li: (props: any) => React.createElement('li', { className: 'text-muted leading-7', ...props }),
  a: (props: any) => React.createElement('a', { className: 'text-brand hover:underline', ...props }),
  strong: (props: any) => React.createElement('strong', { className: 'font-semibold text-fg', ...props }),
  blockquote: (props: any) => React.createElement('blockquote', { className: 'border-l-4 border-border pl-4 my-4 italic text-muted', ...props }),
};

export function MDXContent({ source }: { source: MDXRemoteSerializeResult }) {
  return <MDXRemote {...source} components={mdxComponents} />;
}
