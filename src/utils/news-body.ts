import DOMPurify from 'dompurify';

// Old records contain ordinary text, including literal angle brackets.
// Only bodies written by the rich editor opt into HTML rendering.
export const newsBodyStart = '<article data-news-body="1">';
export const newsBodyEnd = '</article>';

export function formattedNewsHtml(body: string): string | undefined {
  if (!body.startsWith(newsBodyStart) || !body.endsWith(newsBodyEnd)) return;
  return DOMPurify.sanitize(
    body.slice(newsBodyStart.length, -newsBodyEnd.length),
    {
      ALLOWED_TAGS: [
        'p',
        'br',
        'strong',
        'em',
        'h2',
        'blockquote',
        'ul',
        'ol',
        'li',
        'span',
      ],
      ALLOWED_ATTR: ['data-news-font', 'data-news-size', 'start'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
    },
  );
}

export function newsExcerpt(body: string) {
  const html = formattedNewsHtml(body);
  if (html === undefined) return body;
  const section = document.createElement('template');
  section.innerHTML = html.replace(/<\/(p|li|h2)>/g, ' </$1>');
  return section.content.textContent?.trim() ?? '';
}
