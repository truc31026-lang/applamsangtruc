import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownMessageProps {
  content: string;
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  return (
    <div className="text-sm sm:text-[15px] leading-relaxed text-[#0F2926] space-y-3 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h3 className="font-display text-base font-bold text-[#0F2926] mt-3 first:mt-0">
              {children}
            </h3>
          ),
          h2: ({ children }) => (
            <h3 className="font-display text-base font-bold text-[#0D7A6F] mt-3 first:mt-0">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="font-display text-sm font-bold text-[#0F2926] mt-2.5 first:mt-0">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="leading-relaxed text-[#1E3B37]">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 text-[#1E3B37]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 text-[#1E3B37]">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0F2926]">{children}</strong>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-lg border border-[#D5E4DF] bg-white">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#EEF7F4] border-b border-[#D5E4DF] text-[#0F2926]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#EBF3F0]">{children}</tbody>
          ),
          tr: ({ children }) => <tr className="align-top">{children}</tr>,
          th: ({ children }) => (
            <th className="px-3 py-2 font-semibold whitespace-nowrap">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-[#284743] leading-relaxed">{children}</td>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-lg border border-[#E5DEC9] bg-[#FDFBF4] px-3.5 py-2.5 text-xs sm:text-sm text-[#473D22]">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded bg-[#E8F1EE] px-1.5 py-0.5 font-mono text-xs text-[#0D7A6F]">
              {children}
            </code>
          ),
          hr: () => <hr className="border-[#DCEAE5] my-3" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
