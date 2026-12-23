import type { LegalDocumentId } from '@/constants/legal';

export type ProjectId = 'students' | 'science' | 'campus' | 'alumni';
export interface Project {
  id: ProjectId;
  category: string;
  number: string;
  title: string;
  description: string;
  color: 'aqua' | 'blue' | 'navy' | 'orange';
  symbol: string;
}
export interface NewsItem {
  category: string;
  title: string;
  description: string;
  href: string;
  image: string;
}
export interface FaqItem {
  category: string;
  question: string;
  answer: string;
  href?: string;
  link?: string;
}
export type PageKind =
  | 'teapot'
  | 'home'
  | 'admin'
  | 'anniversary'
  | 'news-article'
  | 'publication'
  | 'about'
  | 'projects'
  | 'project'
  | 'partners'
  | 'news'
  | 'faq'
  | 'contacts'
  | 'events'
  | 'support'
  | 'donation'
  | 'donation-result'
  | 'documents'
  | 'legal'
  | 'reporting'
  | 'governance'
  | 'management'
  | 'results'
  | 'pending';
export interface PageDefinition {
  path: string;
  kind: PageKind;
  title: string;
  eyebrow: string;
  projectId?: ProjectId;
  newsId?: 'council' | 'horizon' | 'scholarship';
  showCapitalFormationLink?: boolean;
  legalDocumentId?: LegalDocumentId;
}

export type PageGroup = Omit<PageDefinition, 'path'> & {
  paths: readonly string[];
};
