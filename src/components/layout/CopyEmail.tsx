"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** Small "copy" button next to an email link; confirms with a check for a moment. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
          } catch {
            /* clipboard blocked: the mailto link still works */
          }
        }}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg"
        aria-label={copied ? "Email address copied" : "Copy email address"}
        data-testid="copy-email"
      >
        <Icon name={copied ? "check" : "copy"} size={14} className={copied ? "text-success" : undefined} />
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </>
  );
}
