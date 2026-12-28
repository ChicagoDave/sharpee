/**
 * screenshot.tsx — app screenshots for content pages. One registry entry per
 * image holds the static import (next/image reads intrinsic size from it, so
 * no page ever states dimensions), the alt text, which belongs with the image
 * rather than with whichever page happens to show it, and what kind of
 * capture it is.
 *
 * Two kinds of capture, drawn differently:
 *  - a "window" is the whole app window. It carries its own rounding and drop
 *    shadow on a transparent margin, so the figure adds no border, radius, or
 *    shadow of its own — it only cancels the article's horizontal padding,
 *    letting the shot span the full content column.
 *  - a "detail" is one part of the window, cropped square with no margin. The
 *    figure gives it a border and a radius, keeps it inside the text column,
 *    and never draws it wider than it was captured, so its text stays sharp.
 *
 * Public interface: <Screenshot name caption?> — available in every .mdx via
 * the global element map (src/mdx-components.tsx). Owner: website.
 */

import Image, { type StaticImageData } from "next/image";

import language from "@/images/chord-writer/language.png";
import phraseCard from "@/images/chord-writer/phrase-card.png";
import phraseList from "@/images/chord-writer/phrase-list.png";
import phrases from "@/images/chord-writer/phrases.png";
import play from "@/images/chord-writer/play.png";
import publish from "@/images/chord-writer/publish.png";
import tests from "@/images/chord-writer/tests.png";
import worldMap from "@/images/chord-writer/world-map.png";

type Shot = { src: StaticImageData; alt: string; kind: "window" | "detail" };

/** Every screenshot the content pages can reference, by name. All are of Chord Ava 3.1.1, except language, which is of 3.2.0. */
const SHOTS = {
  "chord-writer/play": {
    src: play,
    kind: "window",
    alt: "The Chord Ava window with The Folly at Fernhill open: the story source in the editor on the left, with pills behind its phrase names, and on the right the Project list above the Play tab, where the story has printed its title and its first room.",
  },
  "chord-writer/tests": {
    src: tests,
    kind: "window",
    alt: "The Chord Ava window on the Tests tab: the Cards tab shows one line's turns as cards, each with the story's reply and its claim, and three branch cards where the line forks. The strip at the bottom reads All 11 lines pass, beside the Run button.",
  },
  "chord-writer/world-map": {
    src: worldMap,
    kind: "detail",
    alt: "The World tab on Map: the story's rooms as boxes joined by lines, on a ground level and a level below it, with the Iron Gates room picked out.",
  },
  "chord-writer/phrases": {
    src: phrases,
    kind: "detail",
    alt: "The Phrases tab: a note that changes here change the source, then one row to a phrase under the headings Used, Name and Text. The phrase night-wind has three texts under a button that reads randomly, and the last line takes a new phrase with an Add button.",
  },
  "chord-writer/phrase-card": {
    src: phraseCard,
    kind: "detail",
    alt: "The editor with a card open under the line phrase distant-bell: the card is headed define phrase distant-bell, shows the phrase's text in a box, and has the buttons Keep and Go to the text.",
  },
  "chord-writer/phrase-list": {
    src: phraseList,
    kind: "detail",
    alt: "The editor with a list open under the caret after the letters phrase f: eight phrase names that start with f, each with the start of its text beside it, and Write new text as the last row.",
  },
  "chord-writer/language": {
    src: language,
    kind: "detail",
    alt: "The Language tab: a Find a phrase box, three menus, and the buttons Check Overrides, Export and Import. Under them the Taking section is open in the Actions group, with one row to a phrase: its name, its text in a box, and for most of them a note of how the text reads to a player, such as You already have the brass lamp.",
  },
  "chord-writer/publish": {
    src: publish,
    kind: "detail",
    alt: "The Publish tab after a publish: a checkbox for the in-page menu, the Publish and Reveal in Finder buttons beside the zip's name and size, and under them the toolchain's output ending with the story's IFID and the zip's path.",
  },
} as const satisfies Record<string, Shot>;

export type ScreenshotName = keyof typeof SHOTS;

/**
 * A screenshot with an optional caption.
 *
 * @param name — registry key; the alt text, the intrinsic size and the kind
 *   of capture come with it.
 * @param caption — the editorial line under the image. Omit when the
 *   surrounding prose already says what the reader is looking at.
 */
export function Screenshot({ name, caption }: { name: ScreenshotName; caption?: string }) {
  const shot: Shot = SHOTS[name];
  const isWindow = shot.kind === "window";
  return (
    <figure className={isWindow ? "-mx-6 my-6 sm:-mx-10" : "my-6"}>
      {/* An app window scaled to a text column loses its smallest labels, so
          the image opens at full size in a new tab. */}
      <a
        href={shot.src.src}
        target="_blank"
        rel="noreferrer"
        className="block cursor-zoom-in"
        title="Open at full size"
      >
        {/* h-auto/w-full: the intrinsic width from the static import would
            otherwise render at full size and overflow the column. A detail
            also stops at its captured width, so it is never scaled up. */}
        <Image
          src={shot.src}
          alt={shot.alt}
          sizes="(max-width: 860px) 100vw, 860px"
          className={isWindow ? "h-auto w-full" : "h-auto w-full rounded-lg border border-border"}
          style={isWindow ? undefined : { maxWidth: shot.src.width }}
        />
      </a>
      {caption && (
        <figcaption className={isWindow ? "px-6 pt-1 text-[13px] text-muted sm:px-10" : "pt-1 text-[13px] text-muted"}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
