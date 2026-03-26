'use client';

import { useMatchConfigStore } from '@/features/match-config';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Code, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function PayloadPreview() {
  const { generatePayload } = useMatchConfigStore();
  const [copied, setCopied] = useState(false);
  
  const payload = generatePayload();
  const json = JSON.stringify(payload, null, 2);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Code className="h-4 w-4 text-cyan-500" />
          Robot Payload
        </CardTitle>
        <button
          onClick={copyToClipboard}
          className={cn(
            'p-1.5 rounded transition-colors',
            copied ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
          )}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-hidden p-0">
        <pre className="h-full overflow-auto p-3 text-[11px] font-mono text-zinc-300 bg-zinc-950/50 rounded-b-xl">
          <code>{json}</code>
        </pre>
      </CardContent>
    </Card>
  );
}
