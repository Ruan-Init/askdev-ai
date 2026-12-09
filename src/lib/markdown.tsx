import type { ReactNode } from "react";

/**
 * Minimal Markdown renderer — no dependencies, no dangerouslySetInnerHTML.
 * Supports: headings (#, ##, ###), bold, italic, inline code, fenced code
 * blocks, unordered/ordered lists, blockquotes and paragraphs.
 * Built to be streaming-safe: unclosed fences or markers render as-is
 * instead of breaking the layout.
 */

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\n]+\*)/g;
  const parts = text.split(pattern);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded-md border border-accent/25 bg-accent/15 px-1.5 py-0.5 font-mono text-[0.85em] text-accent-bright"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <span key={key}>{part}</span>;
  });
}

function isSpecialLine(line: string): boolean {
  const t = line.trim();
  return (
    t.startsWith("```") ||
    /^#{1,3}\s/.test(t) ||
    /^[-*]\s+/.test(t) ||
    /^\d+\.\s+/.test(t) ||
    t.startsWith("> ")
  );
}

export function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence (or EOF)
      blocks.push(
        <pre
          key={key++}
          className="overflow-x-auto rounded-xl border border-edge bg-[#080a18] p-4 text-sm leading-relaxed text-zinc-100 shadow-[0_8px_24px_rgb(0_0_0/0.4)]"
        >
          {lang ? (
            <span className="mb-3 flex items-center gap-2 border-b border-edge pb-2 font-mono text-[0.7rem] font-medium uppercase tracking-widest text-glow">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-glow shadow-[0_0_6px_rgb(34_211_238/0.9)]" />
              {lang}
            </span>
          ) : null}
          <code className="font-mono whitespace-pre">{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Heading
    const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length;
      const content = renderInline(heading[2], `h${key}`);
      if (level === 1) {
        blocks.push(
          <h1 key={key++} className="font-display text-xl font-bold tracking-tight text-white">
            {content}
          </h1>,
        );
      } else if (level === 2) {
        blocks.push(
          <h2 key={key++} className="font-display text-lg font-bold tracking-tight text-white">
            {content}
          </h2>,
        );
      } else {
        blocks.push(
          <h3 key={key++} className="font-display text-base font-semibold text-white">
            {content}
          </h3>,
        );
      }
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++} className="list-disc space-y-1 pl-5 marker:text-accent-bright">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul${key}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++} className="list-decimal space-y-1 pl-5 marker:font-mono marker:text-glow">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol${key}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quotes: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quotes.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="rounded-r-lg border-l-2 border-glow/70 bg-glow/5 py-1 pl-4 text-mist italic"
        >
          {renderInline(quotes.join(" "), `bq${key}`)}
        </blockquote>,
      );
      continue;
    }

    // Blank line
    if (trimmed === "") {
      i++;
      continue;
    }

    // Paragraph (gather consecutive plain lines)
    const para: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !isSpecialLine(lines[i])) {
      para.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++} className="leading-relaxed">
        {renderInline(para.join(" "), `p${key}`)}
      </p>,
    );
  }

  return <div className="space-y-3 text-[0.95rem]">{blocks}</div>;
}
