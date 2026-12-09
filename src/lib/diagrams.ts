/**
 * Foldable Sentropic diagram scenes for `DiagramSceneFigure`.
 *
 * A scene is a `generic@2` semantic document (entities, relations, ports)
 * whose JSON carries two extensions: `sentropic:diagram-presentation`
 * (per-entity card texts and icons) and `sentropic:ds-layout-hints`
 * (declaration order, the `ds-layout-hints@2` vocabulary). This module
 * assembles the figure's props from that JSON: the document as shipped, the
 * presentation keyed by occurrence ref, and the lowered layout hints. The
 * registry and executor bindings are the ones the
 * `@sentropic/diagram-canvas` engine ships for `generic@2` scenes.
 */
import {
  DIAGRAM_PRESENTATION_V2_CONTRACT_PIN,
  lowerLayoutHintsV2,
  occurrenceRef,
} from '@sentropic/diagram-core';
import {
  shippedSceneBindings,
  shippedSceneRegistry,
  type SceneDocument,
  type ScenePresentation,
} from '@sentropic/diagram-canvas/diagramSceneModel';
import type { DiagramSceneFigureLabels } from '@sentropic/design-system-svelte';
import source from '@/content/diagrams/sentropic-tools.json';

export { shippedSceneBindings, shippedSceneRegistry };

/** Diagram ids known to `!schema` markdown blocks. */
export const DIAGRAM_IDS: ReadonlySet<string> = new Set(['sentropic-tools']);

/** Whether `id` names a scene this module can hand to the figure. */
export function isDiagram(id: string): boolean {
  return DIAGRAM_IDS.has(id);
}

interface SceneExtension {
  namespace: string;
  source: string;
}

function extensionSource(scene: typeof source, namespace: string): Record<string, any> {
  const extension = (scene.extensions as SceneExtension[]).find(
    (candidate) => candidate.namespace === namespace,
  );
  return extension ? JSON.parse(extension.source) : {};
}

const presentationSource = extensionSource(source, 'sentropic:diagram-presentation');
const hintsSource = extensionSource(source, 'sentropic:ds-layout-hints');

function occurrenceKey(entityId: string): string {
  return occurrenceRef(`e.${entityId.slice(entityId.indexOf(':') + 1)}`);
}

type SceneEntity = (typeof source.entities)[string];

/** Card or zone form of an entity the presentation extension does not mention. */
function defaultFormForEntity(entity: SceneEntity): string {
  if (entity.type === 'container' || entity.type === 'grouping') return 'container';
  if (entity.type === 'legend') return 'legend';
  if (entity.type === 'legend-key') return 'legend-key';
  return 'card';
}

/** Title of an entity the presentation extension does not title: its name. */
function defaultTitleForEntity(entity: SceneEntity): string {
  const attributes = entity.attributes as Record<string, any>;
  if (attributes.name?.kind === 'text') return String(attributes.name.value);
  if (entity.type === 'junction' && attributes.operator?.kind === 'enum') {
    return String(attributes.operator.value).toUpperCase();
  }
  return entity.id;
}

/** The semantic document, extensions included (the engine reads the entities). */
const document = source as unknown as SceneDocument;

/**
 * The presentation of every entity, keyed by occurrence ref. Mirrors the
 * design system's own `dossierDiagramLayout` assembly: an entry for every
 * entity (containers included, so zones fold), the form falling back to the
 * entity type, and the title falling back to the entity name — without a
 * title the figure draws bare labels instead of cards and zones.
 */
const presentation = {
  contractPin: DIAGRAM_PRESENTATION_V2_CONTRACT_PIN,
  entities: Object.fromEntries(
    Object.values(source.entities).map((entity) => {
      const override =
        presentationSource.entities?.[occurrenceKey(entity.id)] ??
        presentationSource.entities?.[entity.id];
      const anatomy = override?.anatomy ?? presentationSource.anatomy;
      const title = override?.text?.title ?? defaultTitleForEntity(entity);
      const text = override?.text === undefined ? { title } : { title, ...override.text };
      return [
        occurrenceKey(entity.id),
        {
          form: override?.form ?? defaultFormForEntity(entity),
          text,
          ...(anatomy === undefined ? {} : { anatomy }),
          ...(override?.icon === undefined ? {} : { icon: override.icon }),
          ...(override?.categoryRef === undefined ? {} : { categoryRef: override.categoryRef }),
        },
      ];
    }),
  ),
  legends: {},
  categoryTokens: [],
} as unknown as ScenePresentation;

/** The layout hints of the scene, lowered from the `ds-layout-hints@2` words. */
const hints = lowerLayoutHintsV2(hintsSource);

/** The assembled scene of `!schema`-embeddable diagrams, by id. */
const SCENES: Record<string, { document: SceneDocument; presentation: ScenePresentation; hints: typeof hints }> = {
  'sentropic-tools': { document, presentation, hints },
};

export interface DiagramScene {
  document: SceneDocument;
  presentation: ScenePresentation;
  hints: typeof hints;
}

/** The scene of one diagram, or `undefined` when the id is unknown. */
export function getDiagramScene(id: string): DiagramScene | undefined {
  return SCENES[id];
}

/**
 * Figure labels in the site's language: the defaults of the figure are
 * English, so the localized strings are passed explicitly.
 */
export function diagramLabels(t: (key: string) => string): Partial<DiagramSceneFigureLabels> {
  return {
    navigator: t('diagram.navigator'),
    step: t('diagram.step'),
    scenario: t('diagram.scenario'),
    node: t('diagram.node'),
    previous: t('diagram.previous'),
    next: t('diagram.next'),
    allScenarios: t('diagram.allScenarios'),
    controls: t('diagram.controls'),
    zoomIn: t('diagram.zoomIn'),
    zoomOut: t('diagram.zoomOut'),
    fit: t('diagram.fit'),
    viewAll: t('diagram.viewAll'),
    fullscreen: t('diagram.fullscreen'),
    zoomLevel: (percent) => t('diagram.zoomLevel').replace('{n}', String(percent)),
    viewport: t('diagram.viewport'),
    expand: (title) => t('diagram.expand').replace('{title}', title),
    collapse: (title) => t('diagram.collapse').replace('{title}', title),
    contains: t('diagram.contains'),
    legend: t('diagram.legend'),
  };
}
