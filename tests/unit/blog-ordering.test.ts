import { describe, expect, it } from 'vitest';
import { loadBlogContent, sortBlogPostsByDateDesc } from '@/lib/content';

type Fixture = { id: string; date?: string; order?: number };

const ids = (items: Fixture[]): string[] => items.map((item) => item.id);

describe('sortBlogPostsByDateDesc', () => {
  it('lists the newest article first', () => {
    const posts: Fixture[] = [
      { id: 'oldest', date: '2026-02-18', order: 1 },
      { id: 'newest', date: '2026-12-15', order: 7 },
      { id: 'middle', date: '2026-02-27', order: 5 },
    ];

    expect(ids(sortBlogPostsByDateDesc(posts))).toEqual(['newest', 'middle', 'oldest']);
  });

  it('keeps the series reading order for articles sharing a date', () => {
    const posts: Fixture[] = [
      { id: 'keynote-behind-the-scenes', date: '2026-12-15', order: 10 },
      { id: 'knowing-how-to-decide', date: '2026-12-15', order: 9 },
      { id: 'infinite-refactoring-knowledge-engineering', date: '2026-12-15', order: 8 },
      { id: 'code-factory-2026', date: '2026-12-15', order: 7 },
    ];

    expect(ids(sortBlogPostsByDateDesc(posts))).toEqual([
      'code-factory-2026',
      'infinite-refactoring-knowledge-engineering',
      'knowing-how-to-decide',
      'keynote-behind-the-scenes',
    ]);
  });

  it('sends articles without a valid date last, by ascending order', () => {
    const posts: Fixture[] = [
      { id: 'no-date', order: 2 },
      { id: 'empty-date', date: '', order: 1 },
      { id: 'garbage-date', date: 'not-a-date', order: 3 },
      { id: 'bad-month', date: '2026-13-01', order: 4 },
      { id: 'overflow-day', date: '2026-02-30', order: 5 },
      { id: 'non-iso', date: '27/02/2026', order: 6 },
      { id: 'dated', date: '2026-02-18', order: 99 },
    ];

    expect(ids(sortBlogPostsByDateDesc(posts))).toEqual([
      'dated',
      'empty-date',
      'no-date',
      'garbage-date',
      'bad-month',
      'overflow-day',
      'non-iso',
    ]);
  });

  it('treats a missing order as last within the same date', () => {
    const posts: Fixture[] = [
      { id: 'without-order', date: '2026-12-15' },
      { id: 'with-order', date: '2026-12-15', order: 7 },
    ];

    expect(ids(sortBlogPostsByDateDesc(posts))).toEqual(['with-order', 'without-order']);
  });

  it('does not mutate the input array', () => {
    const posts: Fixture[] = [
      { id: 'oldest', date: '2026-02-18', order: 1 },
      { id: 'newest', date: '2026-12-15', order: 7 },
    ];
    const snapshot = [...posts];

    sortBlogPostsByDateDesc(posts);

    expect(posts).toEqual(snapshot);
  });

  it('handles an empty list', () => {
    expect(sortBlogPostsByDateDesc<Fixture>([])).toEqual([]);
  });

  it('orders the FR catalogue from newest to oldest', () => {
    // Front-matter of the listed FR articles (who-i-am is listed: false).
    const posts: Fixture[] = [
      { id: 'ai-assisted-software-engineering', date: '2026-02-18', order: 1 },
      { id: 'recent-progress-in-model-capabilities', date: '2026-02-20', order: 2 },
      { id: 'coding-assistant-alternatives', date: '2026-02-21', order: 3 },
      { id: 'ai-dev-autonomy', date: '2026-02-22', order: 4 },
      { id: 'neurodivergent-society', date: '2026-02-27', order: 5 },
      { id: 'code-factory-2026', date: '2026-12-15', order: 7 },
      { id: 'infinite-refactoring-knowledge-engineering', date: '2026-12-15', order: 8 },
      { id: 'knowing-how-to-decide', date: '2026-12-15', order: 9 },
      { id: 'keynote-behind-the-scenes', date: '2026-12-15', order: 10 },
    ];

    expect(ids(sortBlogPostsByDateDesc(posts))).toEqual([
      'code-factory-2026',
      'infinite-refactoring-knowledge-engineering',
      'knowing-how-to-decide',
      'keynote-behind-the-scenes',
      'neurodivergent-society',
      'ai-dev-autonomy',
      'coding-assistant-alternatives',
      'recent-progress-in-model-capabilities',
      'ai-assisted-software-engineering',
    ]);
  });
});

describe('loadBlogContent ordering', () => {
  it('returns the FR blog list from newest to oldest', async () => {
    const posts = await loadBlogContent('fr');

    expect(posts.map((post) => post.id)).toEqual([
      'code-factory-2026',
      'infinite-refactoring-knowledge-engineering',
      'knowing-how-to-decide',
      'keynote-behind-the-scenes',
      'neurodivergent-society',
      'ai-dev-autonomy',
      'coding-assistant-alternatives',
      'recent-progress-in-model-capabilities',
      'ai-assisted-software-engineering',
    ]);
  });

  it('returns the EN blog list from newest to oldest', async () => {
    const posts = await loadBlogContent('en');

    expect(posts.map((post) => post.id)).toEqual([
      'code-factory-2026',
      'infinite-refactoring-knowledge-engineering',
      'knowing-how-to-decide',
      'keynote-behind-the-scenes',
      'neurodivergent-society',
      'ai-dev-autonomy',
      'ai-assisted-software-engineering',
      'coding-assistant-alternatives',
      'recent-progress-in-model-capabilities',
    ]);
  });
});
