import { useState } from 'react';
import { news as archive } from '@/constants/news';
import { staffBase, staffResult, type ContentRecord } from '@/api/staff';
import {
  collectionApi,
  isPublished,
  publicContentParams,
} from '@/api/staff-content';
import type { RequestParams } from '@/api/generated/http-client';
import { useStaffResource } from '@/hooks/requests/queries/use-staff-resource';
import { PublicationCard } from './published-content';
import { SiteLink } from './site-link';

type NewsEntry = {
  id: string;
  title: string;
  item: ContentRecord;
  archive?: { href: string; image: string };
};
const archivedEntries: NewsEntry[] = archive.map((item) => ({
  id: item.href,
  title: item.title,
  item: { category: item.category, summary: item.description },
  archive: item,
}));

function loadNews(params: RequestParams) {
  return collectionApi.news.list({ ...publicContentParams, ...params });
}

function publicationTime(item: ContentRecord) {
  return Date.parse(item.published_at ?? item.created_at ?? '') || 0;
}

export function NewsGrid({ limit }: { limit?: number }) {
  const { data, error, loading, reload } = useStaffResource(
    staffResult,
    loadNews,
    Boolean(staffBase),
  );
  const [category, setCategory] = useState('');
  const entries: NewsEntry[] = staffBase
    ? (Array.isArray(data) ? data : [])
        .flatMap((item) =>
          item.id && item.title && isPublished('news', item)
            ? [{ id: item.id, title: item.title, item }]
            : [],
        )
        .sort((a, b) => publicationTime(b.item) - publicationTime(a.item))
    : archivedEntries;
  const categories = new Map<string, string>();
  for (const { item } of entries) {
    const name = item.category?.trim();
    if (name) categories.set(name.toLocaleLowerCase('ru'), name);
  }
  const selected = categories.has(category) ? category : '';
  const visible = entries
    .filter(
      ({ item }) =>
        !selected || item.category?.trim().toLocaleLowerCase('ru') === selected,
    )
    .slice(0, limit);

  if (loading)
    return (
      <>
        <p className="news-feed-status news-loading" role="status">
          Загружаем новости…
        </p>
        <noscript>
          <p>
            Для загрузки свежих новостей включите JavaScript. Архивные статьи
            доступны по ссылкам ниже.
          </p>
          <ul>
            {archive.map((item) => (
              <li key={item.href}>
                <SiteLink href={item.href}>{item.title}</SiteLink>
              </li>
            ))}
          </ul>
        </noscript>
      </>
    );
  if (error)
    return (
      <div className="news-feed-status" role="status">
        Не удалось загрузить новости.{' '}
        <button type="button" onClick={reload}>
          Попробовать снова
        </button>
      </div>
    );
  if (!entries.length)
    return (
      <p className="news-feed-status">Пока нет опубликованных новостей.</p>
    );

  return (
    <div className="news-feed">
      {!limit && categories.size > 0 && (
        <div
          className="news-filters"
          role="group"
          aria-label="Рубрики новостей"
        >
          <button
            type="button"
            aria-pressed={!selected}
            onClick={() => setCategory('')}
          >
            Все новости
          </button>
          {[...categories]
            .sort((a, b) => a[1].localeCompare(b[1], 'ru'))
            .map(([key, name]) => (
              <button
                type="button"
                key={key}
                aria-pressed={key === selected}
                onClick={() => setCategory(key)}
              >
                {name}
              </button>
            ))}
        </div>
      )}
      <div className="published-grid" data-layout="editorial">
        {visible.map((entry) => (
          <PublicationCard key={entry.id} collection="news" {...entry} />
        ))}
      </div>
    </div>
  );
}
