import type { ReactNode } from "react";

// Renders the text the admin writes, with the everyday formatting people paste from
// Word, ChatGPT or WhatsApp:
//   blank line = new paragraph     # / ## / ### = heading     - or • = bullet     1. = numbered
//   **bold**   *italic*   _italic_
// It builds React elements, never raw HTML, so nothing typed in the admin can inject markup.
export function BlogContent({ content, compact = false }: { content: string; compact?: boolean }) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div
      className={
        compact
          ? "space-y-3 text-sm leading-relaxed text-slate-700"
          : "space-y-5 text-base leading-relaxed text-slate-700 sm:text-lg"
      }
    >
      {blocks.map((block, index) => renderBlock(block, index, compact))}
    </div>
  );
}

const BULLET = /^\s*(?:[-*•])\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^#{1,6}\s+/;

function renderBlock(block: string, key: number, compact: boolean) {
  const lines = block.split("\n");

  if (HEADING.test(block) && lines.length === 1) {
    return (
      <h3
        key={key}
        className={compact ? "pt-1 font-sans text-base font-semibold text-foreground" : "pt-4 text-2xl text-foreground sm:text-3xl"}
      >
        {inline(block.replace(HEADING, "").replace(/^\*\*(.*)\*\*$/, "$1"))}
      </h3>
    );
  }
  if (lines.every((line) => BULLET.test(line))) {
    return (
      <ul key={key} className="list-disc space-y-1 pl-5">
        {lines.map((line, i) => (
          <li key={i}>{inline(line.replace(BULLET, ""))}</li>
        ))}
      </ul>
    );
  }
  if (lines.every((line) => NUMBERED.test(line))) {
    return (
      <ol key={key} className="list-decimal space-y-1 pl-5">
        {lines.map((line, i) => (
          <li key={i}>{inline(line.replace(NUMBERED, ""))}</li>
        ))}
      </ol>
    );
  }
  // A heading line followed by text in the same block: show the heading, then the text.
  if (HEADING.test(lines[0])) {
    return (
      <div key={key} className="space-y-2">
        {renderBlock(lines[0], 0, compact)}
        {renderBlock(lines.slice(1).join("\n"), 1, compact)}
      </div>
    );
  }
  return (
    <p key={key} className="whitespace-pre-line">
      {inline(block)}
    </p>
  );
}

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    if (/^(\*[^*\s][^*]*\*|_[^_\s][^_]*_)$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

// The same text with the formatting symbols removed, for short previews and search descriptions.
export function plainText(content: string) {
  return content
    .replace(/\r\n/g, "\n")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "• ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1$2")
    .replace(/(^|\W)_([^_\s][^_]*)_/g, "$1$2")
    .trim();
}
