/**
 * @module src/components/shared/MarkdownRenderer
 * @description Safe Markdown renderer stripping raw HTML tags completely to prevent XSS.
 * @security Uses react-markdown WITHOUT rehype-raw per Section 4.1 Threat #9.
 */

import ReactMarkdown from 'react-markdown';

export function MarkdownRenderer({ content }: { content: string | null | undefined }) {
  if (!content) return null;
  return (
    <div className="prose prose-slate max-w-none prose-headings:text-indigo-950 prose-a:text-indigo-600">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
