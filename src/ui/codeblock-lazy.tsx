// Every MDX page maps its elements to these, few show code: split off, only
// those load the code block. In a client component on purpose, `dynamic` in a
// server component doesn't split the client code it reaches
'use client';

import dynamic from 'next/dynamic';
import type { PropsWithChildren } from 'react';

// Without its chunk (offline, or gone after a deploy) the code is still there
// to read: a rejected import would replace the whole page with an error
const PlainCode = ({ children }: PropsWithChildren) => (
  <pre className="my-6 overflow-auto py-2">{children}</pre>
);
const Plain = ({ children }: PropsWithChildren) => <div>{children}</div>;

export const CodeBlock = dynamic(() =>
  import('./codeblock').then(
    module => module.CodeBlock,
    () => PlainCode,
  ),
);

export const CodeBlockTabs = dynamic(() =>
  import('./codeblock').then(
    module => module.CodeBlockTabs,
    () => Plain,
  ),
);

export const CodeBlockTabsList = dynamic(() =>
  import('./codeblock').then(
    module => module.CodeBlockTabsList,
    () => Plain,
  ),
);

export const CodeBlockTabsTrigger = dynamic(() =>
  import('./codeblock').then(
    module => module.CodeBlockTabsTrigger,
    () => Plain,
  ),
);

export const CodeBlockTab = dynamic(() =>
  import('./codeblock').then(
    module => module.CodeBlockTab,
    () => Plain,
  ),
);
