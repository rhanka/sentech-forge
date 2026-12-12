/**
 * Foldable Sentropic diagram scenes for `DiagramSceneFigure`.
 *
 * A scene is a semantic document (entities, relations, ports) of one of the
 * profiles the shipped registry carries — `generic@2`, `archimate@2`,
 * `process@1` — whose JSON can carry the `sentropic:diagram-presentation`
 * extension (per-entity card texts and icons), the
 * `sentropic:ds-layout-hints` extension (declaration order, the
 * `ds-layout-hints@2` vocabulary) and, for `process@1`, the
 * `sentropic:process-flow` direction. This module assembles the figure's
 * props from that JSON: the document as shipped, the presentation keyed by
 * occurrence ref, and the lowered layout hints. The registry and executor
 * bindings are the ones the `@sentropic/diagram-canvas` engine ships.
 * Scenes are stored per language (`<id>.fr.json`, `<id>.en.json`);
 * `getDiagramScene` falls back to French.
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
import sentropicToolsSource from '@/content/diagrams/sentropic-tools.json';
import clusterFederationFr from '@/content/diagrams/cluster-mesh-federation.fr.json';
import clusterFederationEn from '@/content/diagrams/cluster-mesh-federation.en.json';
import dsArchimateFr from '@/content/diagrams/ds-archimate.fr.json';
import dsArchimateEn from '@/content/diagrams/ds-archimate.en.json';
import h2aWorkflowFr from '@/content/diagrams/h2a-workflow.fr.json';
import h2aWorkflowEn from '@/content/diagrams/h2a-workflow.en.json';

export { shippedSceneBindings, shippedSceneRegistry };

/** Page languages a scene can be authored in; French is the fallback. */
export type DiagramLang = 'fr' | 'en';

interface SceneExtension {
  namespace: string;
  source: string;
}

interface SceneEntityLike {
  id: string;
  type: string;
  attributes: Record<string, any>;
}

/** The slice of a scene JSON document this assembly reads. */
interface SceneSourceLike {
  profileRefs?: string[];
  entities: Record<string, SceneEntityLike>;
  extensions?: SceneExtension[];
}

function extensionSource(scene: SceneSourceLike, namespace: string): Record<string, any> {
  const extension = (scene.extensions ?? []).find(
    (candidate) => candidate.namespace === namespace,
  );
  return extension ? JSON.parse(extension.source) : {};
}

function occurrenceKey(entityId: string): string {
  return occurrenceRef(`e.${entityId.slice(entityId.indexOf(':') + 1)}`);
}

type SceneEntity = SceneEntityLike;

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

export interface DiagramScene {
  document: SceneDocument;
  presentation: ScenePresentation;
  hints: ReturnType<typeof lowerLayoutHintsV2>;
}

/**
 * Assemble one scene JSON document into the figure's props.
 *
 * The presentation of every entity, keyed by occurrence ref. Mirrors the
 * design system's own `dossierDiagramLayout` assembly: an entry for every
 * entity (containers included, so zones fold), the form falling back to the
 * entity type, and the title falling back to the entity name — without a
 * title the figure draws bare labels instead of cards and zones.
 *
 * `process@1` is the exception: the engine paints its own boxes from the
 * document (steps in their kinds), and a non-empty presentation would
 * replace them with generic cards, so the scene keeps the empty one.
 */
function assembleScene(source: SceneSourceLike): DiagramScene {
  const presentationSource = extensionSource(source, 'sentropic:diagram-presentation');
  const hintsSource = extensionSource(source, 'sentropic:ds-layout-hints');
  const paintsOwnBoxes = (source.profileRefs ?? []).includes('process@1');

  const presentation = (paintsOwnBoxes
    ? {
        contractPin: DIAGRAM_PRESENTATION_V2_CONTRACT_PIN,
        entities: {},
        legends: {},
        categoryTokens: [],
      }
    : {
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
      }) as unknown as ScenePresentation;

  return {
    // The semantic document, extensions included (the engine reads the entities).
    document: source as unknown as SceneDocument,
    presentation,
    // The layout hints of the scene, lowered from the `ds-layout-hints@2` words.
    hints: lowerLayoutHintsV2(hintsSource),
  };
}

const asSource = (scene: unknown): SceneSourceLike => scene as SceneSourceLike;

/** The assembled scenes of `!schema`-embeddable diagrams, by id and language. */
const SCENES: Record<string, Partial<Record<DiagramLang, DiagramScene>>> = {
  'sentropic-tools': { fr: assembleScene(asSource(sentropicToolsSource)) },
  'cluster-mesh-federation': {
    fr: assembleScene(asSource(clusterFederationFr)),
    en: assembleScene(asSource(clusterFederationEn)),
  },
  'ds-archimate': {
    fr: assembleScene(asSource(dsArchimateFr)),
    en: assembleScene(asSource(dsArchimateEn)),
  },
  'h2a-workflow': {
    fr: assembleScene(asSource(h2aWorkflowFr)),
    en: assembleScene(asSource(h2aWorkflowEn)),
  },
};

/** Diagram ids known to `!schema` markdown blocks. */
export const DIAGRAM_IDS: ReadonlySet<string> = new Set(Object.keys(SCENES));

/** Whether `id` names a scene this module can hand to the figure. */
export function isDiagram(id: string): boolean {
  return DIAGRAM_IDS.has(id);
}

/**
 * The scene of one diagram in the page language, falling back to French
 * when the id has no scene in that language — or `undefined` when the id
 * is unknown.
 */
export function getDiagramScene(id: string, lang: DiagramLang = 'fr'): DiagramScene | undefined {
  const byLang = SCENES[id];
  return byLang?.[lang] ?? byLang?.fr;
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
