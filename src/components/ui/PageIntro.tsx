import type { ReactNode } from "react";

/** Centered page intro with an optional two-tone title (second line in gold). */
export function PageIntro({
  eyebrow,
  title,
  accent,
  children,
  as: Tag = "h1",
  id,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  children?: ReactNode;
  as?: "h1" | "h2";
  id?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center" data-scroll-fade>
      {eyebrow ? <p className="text-eyebrow text-muted">{eyebrow}</p> : null}
      <Tag id={id} className={`text-h2 ${eyebrow ? "mt-3" : ""}`}>
        {title}
        {accent ? (
          <>
            <br />
            <span className="text-accent-text">{accent}</span>
          </>
        ) : null}
      </Tag>
      {children ? <div className="text-lead mx-auto mt-4 max-w-2xl">{children}</div> : null}
    </div>
  );
}
