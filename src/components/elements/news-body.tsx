import { formattedNewsHtml } from '@/utils/news-body';

export function NewsBody({ body }: { body: string }) {
  const html = formattedNewsHtml(body);
  if (html === undefined) return <p className="publication-text">{body}</p>;
  return (
    <div className="news-prose" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
