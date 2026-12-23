"use client";

import { Icon } from "@/components/ui/Icon";
import { useCopy } from "@/components/ui/useCopy";

/** Small "copy" button next to an email link; confirms with a check for a moment. */
export function CopyEmail({ email }: { email: string }) {
  const { copied, copy } = useCopy(); // if the clipboard is blocked, the mailto link still works

  return (
    <>
      <button
        type="button"
        onClick={() => copy(email)}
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
