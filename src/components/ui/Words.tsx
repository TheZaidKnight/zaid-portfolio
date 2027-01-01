import { Fragment, type CSSProperties } from "react";

/**
 * Splits a line into words that can rise into view one after another. Each word sits in its own
 * clipped box, so only transform moves. Spaces stay real text, so the line wraps and reads as usual.
 * `by="letter"` does the same for single letters, for a name set very large.
 */
export default function Words({ text, by = "word", start = 0 }: { text: string; by?: "word" | "letter"; start?: number }) {
  if (by === "letter") {
    return [...text].map((letter, i) =>
      letter === " " ? " " : <Rise key={i} index={start + i}>{letter}</Rise>
    );
  }
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <Rise index={start + i}>{word}</Rise>
    </Fragment>
  ));
}

function Rise({ children, index }: { children: string; index: number }) {
  return (
    <span className="-mb-[0.14em] inline-block overflow-clip pb-[0.14em] align-bottom">
      <span data-word className="inline-block" style={{ "--word": index } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}
