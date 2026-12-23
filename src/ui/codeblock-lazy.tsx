// Every MDX page maps its elements to these, few show code: split off, only
// those load the code block. In a client component on purpose, `dynamic` in a
// server component doesn't split the client code it reaches
'use client';

import dynamic from 'next/dynamic';

export const CodeBlock = dynamic(() =>
  import('./codeblock').then(module => module.CodeBlock),
);

export const CodeBlockTabs = dynamic(() =>
  import('./codeblock').then(module => module.CodeBlockTabs),
);

export const CodeBlockTabsList = dynamic(() =>
  import('./codeblock').then(module => module.CodeBlockTabsList),
);

export const CodeBlockTabsTrigger = dynamic(() =>
  import('./codeblock').then(module => module.CodeBlockTabsTrigger),
);

export const CodeBlockTab = dynamic(() =>
  import('./codeblock').then(module => module.CodeBlockTab),
);
