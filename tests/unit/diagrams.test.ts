import { describe, expect, it } from 'vitest';
import { getDiagramScene, isDiagram, type DiagramScene } from '@/lib/diagrams';
import { parseMarkdown } from '@/lib/markdown';

type PresentationEntry = { form: string; text: { title?: string } };

function entriesOf(scene: DiagramScene | undefined): PresentationEntry[] {
  return Object.values(scene?.presentation.entities ?? {}) as PresentationEntry[];
}

function titlesOf(scene: DiagramScene | undefined): string[] {
  return entriesOf(scene).map((entry) => entry.text.title ?? '');
}

function attributeValue(scene: DiagramScene | undefined, refId: string, name: string): string {
  const byRef = (scene?.document ?? {}) as Record<
    string,
    Record<string, { attributes: Record<string, { value?: unknown }> }>
  >;
  const holder = byRef.entities?.[refId] ?? byRef.relations?.[refId];
  return String(holder?.attributes[name]?.value ?? '');
}

const NEW_SCENES = [
  { id: 'ds-archimate', profile: 'archimate@2' },
  { id: 'cluster-mesh-federation', profile: 'generic@2' },
  { id: 'h2a-workflow', profile: 'process@1' },
] as const;

describe('Solutions diagram registry', () => {
  it.each(NEW_SCENES)('resolves $id in French and English with its profile', ({ id, profile }) => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene(id, lang);
      expect(scene, `${id} (${lang})`).toBeDefined();
      expect(scene?.document.profileRefs).toEqual([profile]);
      expect(Object.keys(scene?.document.entities ?? {}).length).toBeGreaterThan(0);
      expect(scene?.hints).toBeTypeOf('object');
    }
    expect(isDiagram(id)).toBe(true);
  });

  it('defaults to French when no language is passed', () => {
    expect(getDiagramScene('ds-archimate')).toBe(getDiagramScene('ds-archimate', 'fr'));
  });

  it('falls back to French for the French-only sentropic-tools scene', () => {
    const french = getDiagramScene('sentropic-tools', 'fr');
    expect(french).toBeDefined();
    expect(getDiagramScene('sentropic-tools', 'en')).toBe(french);
  });

  it('still resolves nothing for an unknown id', () => {
    expect(getDiagramScene('unknown-id')).toBeUndefined();
    expect(getDiagramScene('unknown-id', 'en')).toBeUndefined();
    expect(isDiagram('unknown-id')).toBe(false);
    expect(parseMarkdown('!schema[Inconnu](unknown-id)\n')).toEqual([]);
  });

  it.each(NEW_SCENES)('parses $id as a diagram block', ({ id }) => {
    expect(parseMarkdown(`!schema[Caption](${id})\n`)).toEqual([
      { type: 'diagram', id, caption: 'Caption' },
    ]);
  });
});

describe('ds-archimate scene', () => {
  it('titles every entity as a card or a layer container, in both languages', () => {
    const expected = {
      fr: ['Métier', 'Applicatif', 'Technique', 'Instruction du dossier', 'Validation', 'Portail client'],
      en: ['Business', 'Application', 'Technology', 'Case handling', 'Approval', 'Customer portal'],
    } as const;

    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('ds-archimate', lang);
      const entries = entriesOf(scene);
      expect(entries).toHaveLength(Object.keys(scene?.document.entities ?? {}).length);
      expect(entries.every((entry) => entry.text.title)).toBe(true);
      expect(entries.some((entry) => entry.form === 'container')).toBe(true);
      expect(entries.some((entry) => entry.form === 'card')).toBe(true);
      for (const title of expected[lang]) {
        expect(titlesOf(scene), `${lang} title ${title}`).toContain(title);
      }
    }
  });
});

describe('cluster-mesh-federation scene', () => {
  it('titles every entity as a card or a zone, in both languages', () => {
    // Painted titles are the short forms that fit one card line; the full
    // labels stay as entity names (checked below).
    const expected = {
      fr: ['Poste local', 'Serveur Sentropic', 'Organisation partenaire', 'Agents de commande'],
      en: ['Local workstation', 'Sentropic server', 'Partner organisation', 'Command-line agents'],
    } as const;

    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('cluster-mesh-federation', lang);
      const entries = entriesOf(scene);
      expect(entries).toHaveLength(Object.keys(scene?.document.entities ?? {}).length);
      expect(entries.every((entry) => entry.text.title)).toBe(true);
      expect(entries.some((entry) => entry.form === 'container')).toBe(true);
      expect(entries.some((entry) => entry.form === 'card')).toBe(true);
      for (const title of expected[lang]) {
        expect(titlesOf(scene), `${lang} title ${title}`).toContain(title);
      }
    }
  });

  it('keeps the full labels as entity names', () => {
    const fr = getDiagramScene('cluster-mesh-federation', 'fr');
    const en = getDiagramScene('cluster-mesh-federation', 'en');
    expect(attributeValue(fr, 'entity:cli', 'name')).toBe('Agents en ligne de commande');
    expect(attributeValue(fr, 'entity:rights', 'name')).toBe('cluster-mesh : droits et audit');
    expect(attributeValue(fr, 'entity:llmmesh', 'name')).toBe('LLM mesh et connecteurs MCP');
    expect(attributeValue(fr, 'entity:remote', 'name')).toBe('Serveur Sentropic distant');
    expect(attributeValue(en, 'entity:rights', 'name')).toBe('cluster-mesh: rights and audit');
    expect(attributeValue(en, 'entity:llmmesh', 'name')).toBe('LLM mesh and MCP connectors');
    expect(attributeValue(en, 'entity:remote', 'name')).toBe('Remote Sentropic server');
  });

  it('labels the controlled session and the planned federation links', () => {
    const fr = getDiagramScene('cluster-mesh-federation', 'fr');
    const en = getDiagramScene('cluster-mesh-federation', 'en');
    expect(attributeValue(fr, 'relation:session', 'label')).toBe('session contrôlée');
    expect(attributeValue(fr, 'relation:federation', 'label')).toBe('fédération prévue');
    expect(attributeValue(en, 'relation:session', 'label')).toBe('controlled session');
    expect(attributeValue(en, 'relation:federation', 'label')).toBe('planned federation');
  });
});

describe('h2a-workflow scene', () => {
  it('keeps the empty presentation so steps paint as native process boxes', () => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('h2a-workflow', lang);
      expect(scene?.presentation.entities).toEqual({});
      expect(scene?.presentation.contractPin).toBeTypeOf('object');
    }
  });

  it('carries five steps from start to end with their flow direction', () => {
    const fr = getDiagramScene('h2a-workflow', 'fr');
    const steps = Object.values(fr?.document.entities ?? {}) as { attributes: Record<string, { value?: unknown }> }[];
    expect(steps.map((step) => step.attributes.name?.value)).toEqual([
      'Cadrage et spécification',
      'Plan en lots',
      'Développement et tests',
      'Revue et fusion',
      'Mise en production',
    ]);
    expect(steps.map((step) => step.attributes.kind?.value)).toEqual([
      'start',
      'task',
      'task',
      'task',
      'end',
    ]);
    expect(attributeValue(fr, 'entity:proc-frame', 'subtitle')).toBe('revue par deux pairs');
    expect(attributeValue(fr, 'entity:proc-prod', 'subtitle')).toBe('acceptation enregistrée');
    expect(Object.keys(fr?.document.relations ?? {})).toHaveLength(4);

    const en = getDiagramScene('h2a-workflow', 'en');
    expect(attributeValue(en, 'entity:proc-frame', 'name')).toBe('Framing and spec');
    expect(attributeValue(en, 'entity:proc-prod', 'subtitle')).toBe('acceptance recorded');
  });
});
