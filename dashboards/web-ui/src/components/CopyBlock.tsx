'use client';

import { useState } from 'react';

export default function CopyBlock({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="pf-copyblock">
      <pre><code>{text}</code></pre>
      <button
        type="button"
        className="pf-btn pf-btn-sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setDone(true);
            setTimeout(() => setDone(false), 1800);
          } catch {
            /* clipboard unavailable */
          }
        }}
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
