import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#0d141a]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      const isSafe = href.startsWith("/") || href.startsWith("https://");
      if (isSafe) {
        const isExternal = href.startsWith("https://");
        return (
          <a
            key={idx}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-medium text-[#1a2d3c] underline underline-offset-4 hover:text-[#008361]"
          >
            {label}
          </a>
        );
      }
      return <span key={idx}>{label}</span>;
    }
    return <span key={idx}>{token}</span>;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5 text-[16px] leading-[1.8] text-[#28313b]">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="pt-3 text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#0d141a]"
            >
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3
              key={index}
              className="pt-2 text-[18px] sm:text-[20px] font-semibold text-[#0d141a]"
            >
              {block.slice(4)}
            </h3>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        const isUnordered = lines.every((l) => l.startsWith("- ") || l.startsWith("* "));
        if (isUnordered) {
          return (
            <ul key={index} className="list-disc pl-6 space-y-2">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }

        const isOrdered = lines.every((l) => /^\d+\.\s+/.test(l));
        if (isOrdered) {
          return (
            <ol key={index} className="list-decimal pl-6 space-y-2">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        }

        return <p key={index}>{renderInline(lines.join(" "))}</p>;
      })}
    </div>
  );
}
