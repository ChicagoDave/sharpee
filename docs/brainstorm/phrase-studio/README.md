# Phrase Studio: a place in Chord Ava for a story's phrases

**Status**: an idea, not decided and not planned. Nothing here is built.

**Where this came from**: a second opinion David asked another model for on 2026-12-12, while the
Test run panel of Chord Ava was being reworked. He pasted its answer into the session and asked
for it to be kept as a feature doc. The text below is that answer, laid out as markdown and
otherwise as written. It was looking at a screenshot of Chord Ava and at a story's runtime and
compiled form; where it names `runtime.ts` and `fernhill.ir.json`, those are the files it was
shown, not checked citations into this repository. Its phrase names and counts illustrate the
interface and are not an inventory of any story.

**One thing to settle before anyone designs from this**: "middle work area" can be read two ways.
As a work tab in the right column's middle group, beside Play and Tests, it fits the layout
Chord Ava has. As a tab beside the story file in the middle of the window, it is the placement
that was set aside for Tests and World on 2026-12-04 because it hides the source.

---

I actually think this is one of the more interesting IDE design opportunities in Chord.

And I'd distinguish two things:

- **Phrases as source-language constructs**: the author defines and maintains them in Chord.
- **Phrases as story content**: they're a collection of authored text that the writer needs to
  inspect, revise, compare, and understand in context.

Those are different ways of working with the same material.

From the runtime and compiled story representation I can inspect, phrases aren't simply strings.
They have identities, locale-specific definitions, variants, strategies, markers, and potentially
entity-scoped overrides. The runtime also resolves phrase producers and handles verbatim text
differently. That's a meaningful amount of authoring structure. (`runtime.ts`, `fernhill.ir.json`)

I wouldn't hide all that behind a conventional string editor.

## My initial recommendation: a Phrase Studio

I'd give phrases a first-class place in Chord Ava, probably accessible through the existing Index
or as another work tab.

Not a modal dialog. Not a floating window that the author has to keep opening and closing.

A persistent, dockable workspace would make more sense.

### What I'd put in it

```
Phrase Studio                                                        en-US

Phrases                              | vine-fruits                    en-US
24 phrases                           |
[ Find a phrase...               ]   | Selection strategy
                                     | Cycling
distant-bell                         |
1 variant                            | Variants
Referenced in story · line 17        | 1  The vine produces its first silver fruit.
                                     | 2  A cluster of fruit hangs beneath the leaves.
smoke-follows                        | 3  The vine is heavy with fruit.
1 variant                            |
Referenced in story · line 23        | Used in
                                     | line 547
vine-fruits                Cycling   |
3 variants · 2 references            | [Go to definition] · [Show references]
                                     |
kettle-softened                      |
1 variant                            |
Referenced in story · line 666       |
```

Conceptual mockup. The phrase names and examples illustrate the interface, not a complete
inventory of the story.

The important elements are:

1. A searchable phrase index.
2. Variant and strategy information.
3. A way to inspect the actual authored text.
4. A way to see where a phrase is used.
5. Navigation back to its source definition.

## Why I think this is valuable

There are several authoring workflows that become much easier.

### 1. Reviewing prose

An author might want to review all the responses to a particular character, or all the text
associated with a room.

They shouldn't have to search through hundreds or thousands of lines of story source.

### 2. Reviewing variants

This is particularly interesting.

If a phrase has cycling, random, ordered, or once behavior, the author needs to understand the
collection as a unit.

I'd provide a preview control that lets them step through the variants, and perhaps simulate the
selection strategy.

### 3. Understanding reuse

One of the great benefits of named phrases is that the same text can be used in multiple places.

I'd make references navigable in both directions:

- From a phrase to every place it is used.
- From a phrase invocation to its definition.

### 4. Localization

Your locale structure makes this especially compelling.

Eventually, the author could compare the same phrase across locales, identify missing
translations, and see whether the variant structure remains consistent.

I wouldn't necessarily build all of that immediately, but I'd make sure the initial design doesn't
prevent it.

## Where I'd put it in Chord Ava

Looking at your actual screenshot, I'd consider three possibilities:

| Location | My opinion |
| --- | --- |
| Separate floating window | Not my preference. Breaks the relationship with the source. |
| Bottom panel alongside Test run | No. That's a reporting area, not an authoring workspace. |
| Middle work area as a Phrase Studio tab | Preferred. Natural fit. |

I'd probably add Phrases to the Index as a navigable resource too, but have it open the Phrase
Studio in the middle workspace.

That gives you two ways to get there without creating another independent window.

## One architectural principle I'd preserve

I would be careful not to create a second source of truth.

The Chord source should remain authoritative.

The Phrase Studio should initially be a structured view over the parsed story, with source
navigation and preview. If you eventually make it editable, edits should update the actual Chord
source, not a parallel phrase database.

This matters particularly because Chord is a language, not just a visual story editor.

## One bigger thought

I wonder whether you're gradually discovering that Chord Ava needs a distinction between the
language editor and the story editor.

The source editor is where the author expresses the story in Chord.

But there are other things authors want to work with as objects:

- Phrases
- Entities
- Rooms
- Endings
- Claims
- Test lines
- Perhaps even the story's vocabulary

These don't necessarily need their own independent editors. They need useful views into the
underlying story model.

That's a pretty powerful IDE concept.

**My suggestion**: Start with a read-only Phrase Studio that provides search, preview, variant
inspection, and source navigation. See whether authors naturally want to spend time there before
investing in a full structured phrase editor.
