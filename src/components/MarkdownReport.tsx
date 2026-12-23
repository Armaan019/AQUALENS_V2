import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-medium text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownReport({ markdown }: { markdown: string }) {
  const blocks = markdown.split(/\n{2,}/);
  return (
    <div className="space-y-4 text-sm font-light leading-relaxed text-white/75">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={idx} className="font-display pt-1 text-lg font-light text-white">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="font-display pt-2 text-sm font-normal text-white">
              {trimmed.slice(4)}
            </h3>
          );
        }
        const lines = trimmed.split("\n");
        if (lines.every((line) => /^\d+\.\s+/.test(line))) {
          return (
            <ol key={idx} className="list-decimal space-y-1.5 pl-5 font-mono text-[13px] text-[#d7ede1]">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx} className="leading-snug">
                  {renderInlineBold(line.replace(/^\d+\.\s+/, ""))}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="max-w-[72ch]">
            {renderInlineBold(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
