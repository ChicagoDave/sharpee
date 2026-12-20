/**
 * Home — the landing page. Describes BOTH products (David's ruling,
 * 2026-07-19, ADR-232 Q-1 partial): Chord, an IF Modeling Language, and
 * Sharpee, the TypeScript platform — with Chord as the front door per
 * ADR-232's Chord-first decision. The opening paragraph also names Chord
 * Ava, the desktop app, in one sentence beside the other two names.
 */

import Link from "next/link";

function Card({ href, title, children }: { href: string; title: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-border bg-surface p-5 no-underline transition-colors hover:border-navy-400"
    >
      <div className="mb-1.5 font-semibold">{title}</div>
      <div className="text-[14px] text-muted">{children}</div>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[860px] px-6 py-10 sm:px-10">
      <h1 className="mb-2 text-[34px] font-bold">Modeling Parser-IF with Chord</h1>
      <p className="mb-6 text-[17px] text-muted">
        <strong className="text-ink">Chord</strong> is a modeling language for parser
        interactive fiction: declare rooms, things, people, and behavior as plain,
        compile-checked facts, and the compiler verifies every name, state, and topic
        before the game runs. Underneath runs{" "}
        <strong className="text-ink">Sharpee</strong>, a TypeScript platform you can also
        author against directly — one engine, two surfaces.{" "}
        <Link href="/chord-writer" className="text-link underline underline-offset-2">
          <strong className="text-ink">Chord Ava</strong>
        </Link>{" "}
        is the desktop app for writing, building, playing and testing a Chord story, on
        macOS, Linux and Windows.
      </p>
      <div className="mb-10 flex items-center gap-4">
        <Link
          href="/chord/getting-started/install"
          className="rounded-lg bg-button px-5 py-2.5 font-semibold text-button-text no-underline"
        >
          Get started
        </Link>
        <Link href="/play" className="text-link underline underline-offset-2">
          or play a story first
        </Link>
        {process.env.SHARPEE_VERSION && (
          <span className="rounded-full bg-wash px-3 py-1 text-[12px]">v{process.env.SHARPEE_VERSION}</span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card href="/chord" title="Chord — the language">
          An IF Modeling Language. One .story file, no build config; the
          compiler checks every name, state, and topic before the game runs.
          Start here for what the language is and how it reads.
        </Card>
        <Card href="/sharpee" title="Sharpee — the platform">
          The TypeScript engine underneath: traits, four-phase actions,
          event-sourced turns, and a text system that never mangles an
          article. Author against it directly, or look under Chord's hood.
        </Card>
        <Card href="/learn/fernhill" title="Learn — the Fernhill tutorial">
          Build "The Folly at Fernhill" in eight chapters: rooms and doors,
          people and patrols, timelines, a state machine, three endings, and
          a browser build with sound and images.
        </Card>
        <Card href="/play" title="Play — in the browser">
          Two stories are playable now. The Folly at Fernhill is the tutorial
          story, and The Relighting is the story The Chord Manual builds.
          Each is a self-contained static page, the same kind of build every
          author gets from one command.
        </Card>
      </div>
    </div>
  );
}
