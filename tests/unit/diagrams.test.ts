import { describe, expect, it } from 'vitest';
import { getDiagramScene, isDiagram, type DiagramScene } from '@/lib/diagrams';
import { parseMarkdown } from '@/lib/markdown';

type PresentationEntry = {
  form: string;
  text: { title?: string; body?: string; kicker?: string; footer?: string };
};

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
  { id: 'h2a-workflow', profile: 'generic@2' },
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
    // Painted card titles are the full entity names in both languages (the
    // English CLI card takes its title from the entity name).
    const expected = {
      fr: [
        'Poste local',
        'Serveur Sentropic',
        'Organisation partenaire',
        'Agents en ligne de commande',
        'cluster-mesh : droits et audit',
        'LLM mesh et connecteurs MCP',
        'Serveur Sentropic distant',
      ],
      en: [
        'Local workstation',
        'Sentropic server',
        'Partner organisation',
        'Command-line agents',
        'cluster-mesh: rights and audit',
        'LLM mesh and MCP connectors',
        'Remote Sentropic server',
      ],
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
  const expectedTitles = {
    fr: [
      'Cadrage et spécification',
      'Plan en lots',
      'Développement et tests',
      'Revue et fusion',
      'Mise en production',
    ],
    en: [
      'Framing and spec',
      'Plan in batches',
      'Development and tests',
      'Review and merge',
      'Production',
    ],
  } as const;

  it('titles every step as an atlas card, complete and in order, in both languages', () => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('h2a-workflow', lang);
      const entries = entriesOf(scene);
      expect(entries).toHaveLength(Object.keys(scene?.document.entities ?? {}).length);
      expect(entries.every((entry) => entry.form === 'card')).toBe(true);
      expect(titlesOf(scene)).toEqual([...expectedTitles[lang]]);
      expect(scene?.presentation.contractPin).toBeTypeOf('object');
    }
  });

  it('paints no context footer on any card, in both languages', () => {
    const footers = (lang: 'fr' | 'en') =>
      entriesOf(getDiagramScene('h2a-workflow', lang)).map((entry) => entry.text.footer ?? '');
    expect(footers('fr')).toEqual(Array(5).fill(''));
    expect(footers('en')).toEqual(Array(5).fill(''));
    for (const lang of ['fr', 'en'] as const) {
      expect(entriesOf(getDiagramScene('h2a-workflow', lang)).every((entry) => entry.text.footer === undefined)).toBe(true);
    }
  });

  it('paints the first and last subtitles as the card body, in both languages', () => {
    const bodies = (lang: 'fr' | 'en') =>
      entriesOf(getDiagramScene('h2a-workflow', lang)).map((entry) => entry.text.body ?? '');
    expect(bodies('fr')).toEqual([
      'revue par deux pairs',
      '',
      '',
      '',
      'acceptation enregistrée',
    ]);
    expect(bodies('en')).toEqual([
      'reviewed by two peers',
      '',
      '',
      '',
      'acceptance recorded',
    ]);
  });

  it('keeps the five step names as entity names, in order', () => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('h2a-workflow', lang);
      const names = (Object.values(scene?.document.entities ?? {}) as { attributes: Record<string, { value?: unknown }> }[]).map(
        (entity) => entity.attributes.name?.value,
      );
      expect(names).toEqual([...expectedTitles[lang]]);
    }
  });

  it('links the five steps top to bottom with four plain links', () => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('h2a-workflow', lang);
      const relations = Object.values(scene?.document.relations ?? {}) as {
        type: string;
        endpoints: { role: string; target: string }[];
        attributes: Record<string, unknown>;
      }[];
      expect(relations).toHaveLength(4);
      expect(relations.every((relation) => relation.type === 'link')).toBe(true);
      expect(relations.every((relation) => Object.keys(relation.attributes).length === 0)).toBe(true);
      const chain = relations.flatMap((relation) =>
        relation.endpoints.filter((endpoint) => endpoint.role === 'source').map((endpoint) => endpoint.target),
      );
      chain.push(relations[relations.length - 1].endpoints.find((endpoint) => endpoint.role === 'target')?.target ?? '');
      expect(chain).toEqual([
        'entity:proc-frame',
        'entity:proc-plan',
        'entity:proc-dev',
        'entity:proc-review',
        'entity:proc-prod',
      ]);
    }
  });

  it('carries the presentation and layout-hints extensions, and no process-flow one', () => {
    for (const lang of ['fr', 'en'] as const) {
      const scene = getDiagramScene('h2a-workflow', lang);
      const namespaces = ((scene?.document as { extensions?: { namespace: string }[] }).extensions ?? []).map(
        (extension) => extension.namespace,
      );
      expect(namespaces).toEqual(['sentropic:diagram-presentation', 'sentropic:ds-layout-hints']);
    }
  });
});
