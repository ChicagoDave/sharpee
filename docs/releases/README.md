# Release notes

One file per published Sharpee release, `release-<version>.md`. These are the
**source of truth** for the release notes on sharpee.net:
`website/scripts/sync-releases.mjs` derives `website/src/lib/releases-data.json`
from this directory at `prebuild`/`predev`, and `/releases` renders it.

Do not hand-edit the JSON, and do not restate a release's content in the page
component. The rule is the same as for `docs/roadmap/`. A page that keeps its
own copy of something in the repository goes out of date without anyone
noticing, and then the published notes disagree with what was released.

## Only published versions get a file

A version that was bumped but never published to npm does not appear here — the
notes describe what an author can install. The one such gap in the 5.x line is
**5.2.0**, whose landings shipped inside 5.3.0; `release-5.3.0.md` says so rather
than leaving a reader to wonder where 5.2.0 went.

## Required header block

Every file carries these, in this order, or the sync script fails the build:

| Field | Meaning |
| --- | --- |
| `**Status**` | `PUBLISHED` — the only value today; a yanked release would say so here |
| `**Published**` | ISO date the npm publish landed, from the registry, not the bump commit |
| `**Chord language**` | `CHORD_LANGUAGE_VERSION` as of that release (ADR-257 — it moves on its own cadence) |
| `**Traces to**` | ADRs and GitHub issues a reader can follow, `·`-separated |

Then a `## What shipped` section whose **first paragraph** becomes the summary on
the site, and a `## Details` section of bullets, each of which becomes one line.
Prose below those two sections stays in the repository and is not published.

## Writing them

Write the content from the commits between the two version bumps
(`git log <previous-bump>..<this-bump>`), not from memory. Where a line comes
from an ADR or an issue, name it, so a reader can find the decision behind the
line.

Write in plain sentences, as the notes from 5.8.0 on do. Say what changed and
what an author has to do about it.
