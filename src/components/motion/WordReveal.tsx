import { Fragment } from "react";

/**
 * Splits text into words that rise into place one after another (CSS only).
 * Screen readers still read the plain sentence; motion is off under reduced motion.
 */
export function WordReveal({ text, start = 0, step = 70 }: { text: string; start?: number; step?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word-reveal" style={{ animationDelay: `${start + i * step}ms` }}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
