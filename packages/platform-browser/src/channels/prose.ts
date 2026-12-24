/**
 * @sharpee/platform-browser/channels/prose — prose channel renderers.
 *
 * Owner context: browser default. Implements ADR-300 D8/D9 rendering for
 * the browser: the seven prose channels each get a renderer, and
 * `preferred-layout` decides what order this turn's entries appear in.
 *
 * Why one factory instead of seven independent renderers: the dispatcher
 * calls `onValue` per channel (ADR-165 §4), so seven independent
 * renderers would append in *manifest* order — a fixed order, which
 * ADR-300 D9 rejects by name because it is wrong the moment a turn emits
 * an action result before a room description. So the prose renderers
 * buffer their entries, and the `preferred-layout` renderer flushes the
 * buffer in the engine's order.
 *
 * That makes this a *client* honouring a preference, which is the whole
 * point of D9 — swapping this flush for one that sorts differently
 * changes what the player sees with no engine change.
 *
 * **Ordering invariant**: `preferred-layout` must be dispatched after the
 * prose channels, i.e. registered after them in the channel registry.
 * `@sharpee/stdlib`'s `STANDARD_CHANNELS` does that and pins it with a
 * test.
 *
 * Public interface: {@link createProseChannelRenderers}, and
 * {@link buildProseParagraph}, the paragraph one entry is drawn as, which
 * the `prologue` renderer shares.
 */

import {
  composeProse,
  joinProseEntries,
  showsEntry,
  presenceLabel,
  type ChannelRenderer,
  type ProsePresentationOptions,
} from '@sharpee/channel-service';
import { PREFERRED_LAYOUT_CHANNEL } from '@sharpee/if-domain';
import type { ChannelDefinition, ProseEntry } from '@sharpee/if-domain';
import type { TextContent } from '@sharpee/text-blocks';
import { renderTextContent } from './text-content.js';

export interface ProseChannelRendererOptions {
  /**
   * Optional callback fired after appending. The browser client uses
   * this to scroll the slot's containing window to the bottom.
   */
  onAfterAppend?(slot: HTMLElement): void;

  /**
   * Optional callback fired with this turn's composed prose flattened to
   * plain text, by the same rule the headless harness uses
   * (`composeProse` then `joinProseEntries`).
   *
   * Exists so the IDE recording bridge can serialize what the ENGINE said
   * rather than re-reading the DOM: `textContent` loses the tight/loose
   * distinction, so a blessed multi-paragraph assertion captured from the
   * DOM would not match headless (ADR-282 D2 and its 2026-07-28
   * amendment). Not fired when the turn flattens to nothing.
   */
  onEntriesText?(text: string): void;

  /**
   * How presence-tagged entries are presented (ADR-328 D3). Absent = the
   * platform default: `absent` entries are hidden, `present`/`concealed`
   * show. The IDE's Play panel passes `{ presence: 'omniscient' }` to
   * watch actors off-stage — every entry shows, labelled by location and
   * classed `main-entry--<presence>`. `onEntriesText` applies the same
   * mode, so what the recording bridge captures is what was shown.
   */
  presentation?: ProsePresentationOptions;
}

/**
 * A set of renderers covering every prose channel plus the ordering
 * channel that flushes them, sharing one buffer.
 */
export interface ProseChannelRenderers {
  /** Channel id → renderer. Register each with the `Renderer`. */
  readonly byChannelId: ReadonlyMap<string, ChannelRenderer>;
  /**
   * Render one whole turn payload at once.
   *
   * For surfaces that hold complete turns rather than consuming a
   * dispatched packet stream — replaying a stored transcript works this
   * way, and a backlog turn is a payload map, not a live dispatch.
   * Equivalent to letting the dispatcher walk the same payload, so both
   * paths compose through the same rule.
   */
  renderPayload(payload: Record<string, unknown>): void;
  /**
   * Empty the slot and drop any half-buffered turn. Same effect as the
   * dispatcher's `clear` channel, for surfaces that reset the pane
   * themselves (as when a stored transcript is replaced wholesale).
   */
  clear(): void;
}

/**
 * Construct the default browser prose renderers.
 *
 * Each entry becomes one `<p class="main-entry prose-<channel>">` in the
 * slot. Entries with `tight: true` also get `main-entry--tight` so CSS
 * can collapse the inter-paragraph margin against the previous entry —
 * which, after D8, is routinely an entry from a different channel, so
 * the class is only correct because the flush renders in composed order.
 *
 * @param slot — the prose slot HTMLElement (typically a `<div>` or
 *   `<article>` inside a scrolling container).
 * @param proseChannelIds — the prose channel ids to render, normally
 *   stdlib's `PROSE_CHANNEL_IDS`.
 * @param opts — append and recording hooks.
 * @returns the renderers, keyed by the channel id to register them under.
 */
export function createProseChannelRenderers(
  slot: HTMLElement,
  proseChannelIds: ReadonlyArray<string>,
  opts: ProseChannelRendererOptions = {},
): ProseChannelRenderers {
  const doc = slot.ownerDocument;

  /** This turn's entries per channel, filled as the dispatcher walks. */
  let buffered: Record<string, unknown[]> = {};

  const byChannelId = new Map<string, ChannelRenderer>();

  function clearSlot(): void {
    buffered = {};
    // Reset slot DOM. State store is reset by the dispatcher.
    while (slot.firstChild) slot.removeChild(slot.firstChild);
  }

  for (const channelId of proseChannelIds) {
    byChannelId.set(channelId, {
      onValue(value: unknown): void {
        if (!Array.isArray(value) || value.length === 0) return;
        (buffered[channelId] ??= []).push(...value);
      },
      onClear(): void {
        clearSlot();
      },
    });
  }

  byChannelId.set(PREFERRED_LAYOUT_CHANNEL, {
    onValue(value: unknown): void {
      const composed = composeProse({ ...buffered, [PREFERRED_LAYOUT_CHANNEL]: value });
      buffered = {};
      if (composed.length === 0) return;

      // Report the engine's own text BEFORE rendering, so the recording
      // bridge never depends on what the DOM ends up looking like.
      const presentation = opts.presentation ?? {};
      if (opts.onEntriesText) {
        const text = joinProseEntries(composed, presentation);
        if (text) opts.onEntriesText(text);
      }

      let appended = false;
      for (let i = 0; i < composed.length; i += 1) {
        const p = buildProseParagraph(doc, composed[i], {
          channelClass: layoutChannelAt(value, i),
          presentation,
        });
        if (!p) continue;
        slot.appendChild(p);
        appended = true;
      }
      if (appended) opts.onAfterAppend?.(slot);
    },
    onClear(): void {
      clearSlot();
    },
  });

  return {
    byChannelId,
    clear: clearSlot,
    renderPayload(payload: Record<string, unknown>): void {
      for (const channelId of proseChannelIds) {
        byChannelId
          .get(channelId)
          ?.onValue(payload[channelId], proseDefinition(channelId));
      }
      byChannelId
        .get(PREFERRED_LAYOUT_CHANNEL)
        ?.onValue(payload[PREFERRED_LAYOUT_CHANNEL], layoutDefinition());
    },
  };
}

/** What `buildProseParagraph` is told beyond the entry itself. */
export interface ProseParagraphOptions {
  /**
   * The channel the entry came from, added as the class `prose-<channel>`
   * for CSS. Absent or null adds no such class.
   */
  channelClass?: string | null;
  /** How presence-tagged entries are presented (ADR-328 D3). Absent = the platform default. */
  presentation?: ProsePresentationOptions;
}

/**
 * Build the paragraph one prose entry is drawn as: the one rule for turn
 * prose and for the prologue (ADR-413 D3), so the two cannot diverge.
 *
 * The element is `<p class="main-entry">`, with `prose-<channel>` when the
 * channel is given, `main-entry--tight` for an entry that sits flush under
 * its predecessor, the entry's own `className`, and `main-entry--<presence>`
 * for a tagged entry. An entry rendered from a message carries
 * `data-message-id` (and `data-source-facts` when it has facts), which is a
 * DOM attribute and not a wire decoration (ADR-333 D3). Its content is drawn
 * by `renderTextContent`, so decorations become their spans.
 *
 * No `white-space: pre-line`: the engine lifts every newline to a block
 * boundary, and a `tight` entry's class is what makes continuation lines
 * stack flush.
 *
 * @param doc the document to create the element in
 * @param raw the entry as it arrived: a `ProseEntry`, or the legacy bare
 *   content array
 * @param opts the channel class and the presence presentation
 * @returns the paragraph, not yet attached; or null when `raw` is not an
 *   entry, or the presentation hides it
 */
export function buildProseParagraph(
  doc: Document,
  raw: unknown,
  opts: ProseParagraphOptions = {},
): HTMLParagraphElement | null {
  const entry = normalizeEntry(raw);
  if (!entry) return null;
  const presentation = opts.presentation ?? {};
  // ADR-328 D3: presentation is the client's — the default hides what the
  // player was absent from or did not perceive (ADR-400 D9); omniscient
  // shows and labels it.
  if (!showsEntry(entry, presentation)) return null;
  const p = doc.createElement('p');
  p.classList.add('main-entry');
  if (opts.channelClass) p.classList.add(`prose-${opts.channelClass}`);
  if (entry.tight) p.classList.add('main-entry--tight');
  // `entry.className` carries semantic identity (game-title, story-version,
  // etc.) for per-piece CSS styling.
  if (entry.className) p.classList.add(entry.className);
  if (entry.presence) p.classList.add(`main-entry--${entry.presence}`);
  if (entry.source) {
    p.dataset.messageId = entry.source.messageId;
    // The facts beside the id, as JSON, for a client that wants to know who
    // a reply was about and what it concerned (ADR-333 D1).
    if (entry.source.facts) p.dataset.sourceFacts = JSON.stringify(entry.source.facts);
  }
  const label = presenceLabel(entry.presence, entry.location, presentation);
  if (label) p.appendChild(doc.createTextNode(`${label} `));
  p.appendChild(renderTextContent(doc, entry.content));
  return p;
}

/**
 * Synthesize the manifest entry for a prose channel. `renderPayload`
 * replays a stored turn rather than a dispatched packet, so there is no
 * live manifest to quote; the shape is fixed by stdlib's definitions.
 */
function proseDefinition(id: string): ChannelDefinition {
  return { id, contentType: 'json', mode: 'append', emit: 'sparse' };
}

/** Manifest entry for `preferred-layout`. See {@link proseDefinition}. */
function layoutDefinition(): ChannelDefinition {
  return { id: PREFERRED_LAYOUT_CHANNEL, contentType: 'json', mode: 'replace', emit: 'always' };
}

/**
 * The channel id at position `i` of a `preferred-layout` value, or
 * `null` when the value is not a usable layout. Used only to tag the
 * rendered element with its source channel for CSS.
 */
function layoutChannelAt(layout: unknown, i: number): string | null {
  if (!Array.isArray(layout)) return null;
  const id = layout[i];
  return typeof id === 'string' && id ? id : null;
}

/**
 * Accept either the `ProseEntry` shape or the legacy bare
 * `TextContent[]` array shape (saves and pre-refactor packets in
 * flight). Returns null for anything that doesn't look like an entry.
 */
function normalizeEntry(raw: unknown): ProseEntry | null {
  if (Array.isArray(raw)) {
    return { content: raw as ReadonlyArray<TextContent> };
  }
  if (raw && typeof raw === 'object' && 'content' in raw) {
    const obj = raw as {
      content: unknown;
      tight?: unknown;
      className?: unknown;
      presence?: unknown;
      perceived?: unknown;
      location?: unknown;
      source?: unknown;
    };
    if (!Array.isArray(obj.content)) return null;
    // ADR-333 D1: provenance is an object with a non-empty string id;
    // anything else is dropped, so a stray field never reaches the DOM.
    const sourceId =
      obj.source && typeof obj.source === 'object' && typeof (obj.source as { messageId?: unknown }).messageId === 'string'
        ? (obj.source as { messageId: string }).messageId
        : '';
    // The facts beside the id (ADR-333 D1 as amended): a flat object of
    // primitives, or nothing — a nested value is dropped, never passed on.
    const rawFacts = sourceId ? (obj.source as { facts?: unknown }).facts : undefined;
    const facts: Record<string, string | number | boolean> = {};
    if (rawFacts && typeof rawFacts === 'object' && !Array.isArray(rawFacts)) {
      for (const [k, v] of Object.entries(rawFacts as Record<string, unknown>)) {
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') facts[k] = v;
      }
    }
    const presence =
      obj.presence === 'present' || obj.presence === 'absent' || obj.presence === 'concealed'
        ? obj.presence
        : undefined;
    return {
      content: obj.content as ReadonlyArray<TextContent>,
      ...(obj.tight ? { tight: true } : {}),
      ...(typeof obj.className === 'string' && obj.className
        ? { className: obj.className }
        : {}),
      ...(presence ? { presence } : {}),
      ...(obj.perceived === false ? { perceived: false } : {}),
      ...(typeof obj.location === 'string' && obj.location ? { location: obj.location } : {}),
      ...(sourceId ? { source: { messageId: sourceId, ...(Object.keys(facts).length > 0 ? { facts } : {}) } } : {}),
    };
  }
  return null;
}
