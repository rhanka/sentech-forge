import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseMarkdown } from '@/lib/markdown';
import { keynoteEmbedUrl } from '@/lib/keynote';
import { getDiagramScene } from '@/lib/diagrams';

describe('!vue keynote blocks', () => {
  it('parses a standalone !vue line into a keynote block', () => {
    const blocks = parseMarkdown('!vue[L’usine agentique](usine/y26)\n');

    expect(blocks).toEqual([
      { type: 'keynote', view: 'usine/y26', caption: 'L’usine agentique' },
    ]);
  });

  it('parses a keynote block between paragraphs without swallowing them', () => {
    const blocks = parseMarkdown('Avant.\n\n!vue[Vue](bio/2002)\n\nAprès.\n');

    expect(blocks.map((block) => block.type)).toEqual(['paragraph', 'keynote', 'paragraph']);
  });

  it('does not parse a !vue line inside a paragraph', () => {
    const blocks = parseMarkdown('Texte !vue[Pas un bloc](usine/y26) suite\n');

    expect(blocks).toHaveLength(1);
    expect(blocks[0].type).toBe('paragraph');
  });

  it('drops an unknown view id, warns, and keeps the other blocks', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const blocks = parseMarkdown('Avant.\n\n!vue[Inconnu](usine/pas-une-vue)\n\nAprès.\n');

    expect(blocks.map((block) => block.type)).toEqual(['paragraph', 'paragraph']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('usine/pas-une-vue'));
    warn.mockRestore();
  });

  it('never breaks the page on a malformed !vue line', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const blocks = parseMarkdown('!vue[Caption](usine)\n!vue(Caption)(usine/y26)\n');

    expect(blocks.every((block) => block.type !== 'keynote')).toBe(true);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('builds the embed URL with the article language and no autoplay or sound', () => {
    expect(keynoteEmbedUrl('usine/y26', 'fr')).toBe(
      'https://dev-mtl-keynote-2026.sent-tech.ca/?at=usine/y26&lang=fr&autoplay=0&sound=0',
    );
    expect(keynoteEmbedUrl('bio/2002', 'en')).toBe(
      'https://dev-mtl-keynote-2026.sent-tech.ca/?at=bio/2002&lang=en&autoplay=0&sound=0',
    );
  });
});

describe('!schema diagram blocks', () => {
  it('parses a standalone !schema line into a diagram block', () => {
    const blocks = parseMarkdown('!schema[Le jeu d’outils](sentropic-tools)\n');

    expect(blocks).toEqual([{ type: 'diagram', id: 'sentropic-tools', caption: 'Le jeu d’outils' }]);
  });

  it('drops an unknown diagram id, warns, and keeps the other blocks', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const blocks = parseMarkdown('!schema[Inconnu](un-autre-schema)\n\nAprès.\n');

    expect(blocks.map((block) => block.type)).toEqual(['paragraph']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('un-autre-schema'));
    warn.mockRestore();
  });

  it('accepts an empty caption', () => {
    const blocks = parseMarkdown('!schema[](sentropic-tools)\n');

    expect(blocks).toEqual([{ type: 'diagram', id: 'sentropic-tools', caption: '' }]);
  });

  it('assembles the scene the design-system figure consumes', () => {
    const scene = getDiagramScene('sentropic-tools');

    expect(scene).toBeDefined();
    expect(scene?.document.entities).toBeTypeOf('object');
    expect(Object.keys(scene?.document.entities ?? {}).length).toBeGreaterThan(0);
    expect(scene?.presentation.contractPin).toBeTypeOf('object');
    expect(scene?.hints).toBeTypeOf('object');
    expect(getDiagramScene('unknown-id')).toBeUndefined();
  });

  it('titles every entity so nodes draw as cards and containers as zones', () => {
    const scene = getDiagramScene('sentropic-tools');
    const entries = Object.values(scene?.presentation.entities ?? {}) as {
      form: string;
      text: { title?: string };
    }[];

    // One entry per entity: without a title the figure falls back to bare
    // labels, and without a container entry zones cannot fold.
    expect(entries).toHaveLength(Object.keys(scene?.document.entities ?? {}).length);
    expect(entries.every((entry) => entry.text.title)).toBe(true);
    expect(entries.some((entry) => entry.form === 'container')).toBe(true);
    expect(entries.some((entry) => entry.form === 'card')).toBe(true);
  });
});

describe('markdown parser regression', () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('still parses standalone images next to embed lines', () => {
    const blocks = parseMarkdown('![Alt](/images/a.png)\n\n!vue[Vue](usine/y26)\n');

    expect(blocks.map((block) => block.type)).toEqual(['image', 'keynote']);
  });

  it('keeps listing embed lines as block starts inside list continuation', () => {
    const blocks = parseMarkdown('- item one\n!vue[Vue](usine/y26)\n');

    expect(blocks.map((block) => block.type)).toEqual(['list', 'keynote']);
  });
});
