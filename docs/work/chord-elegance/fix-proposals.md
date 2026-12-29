# Proposed fixes for eight confirmed failures, 2026-12-29

**Set aside by David on 2026-12-29 (D19): he wants the syntax examined and reduced, not these fixes.** Kept because the causes are worked out here.

Written for David's ruling (D18). Nothing in `packages/` has changed. Each cause was read in the source on this date. None of the fixes has been built or tried.

## K19: SET stops working after an UNDO

**Cause.** `rehydrateTrait` (`packages/world-model/src/traits/implementations.ts`) rebuilds only the platform's own traits. A trait from a story or from the story loader comes back as plain data, without its class. `findTraitWithCapability` reads `capabilities` from the class, so it finds nothing. `settable` is one such trait.

**It is wider than `settable`.** A test on `WorldModel` with an invented trait: before `loadJSON(toJSON())` the trait claims `lowering`; afterwards the entity still has the trait and the claim is gone. UNDO and RESTORE both go through `loadJSON`. Stories in TypeScript that use capability traits should be affected too; that was not tried in a story.

**Fix.** `loadJSON` notes the class of every trait in the world before it clears it, and gives the classes back by trait type. Authors register nothing.

## K20: WEAR, READ, EAT and SHOW skip a refusal to be taken

**Cause.** `requireCarriedOrImplicitTake` (`packages/stdlib/src/actions/enhanced-context.ts`) calls the taking action's own `validate`, `execute` and `report`. A thing's clauses are run by the phase runner around those calls, so here they never run.

**Fix.** Call `runValidatePhase`, `runExecutePhase` and `runReportPhase` instead. DRINK moves the thing by its own code (`drinking.ts`) and changes to the same helper.

**Also changes.** `after the player taking` will run when a thing is taken on the way to another act. A score for taking it will then be paid, which it is not now.

## K21: a second TALK TO says the person doesn't respond

**Cause.** Greeting rows are chosen only when a conversation opens (`packages/story-loader/src/runtime/dialogue.ts`). While it is open nothing answers, and `talking.ts` falls to `no_response`. The guide says `asked again:` is for this. Issue 778 lists the fault. Issue 665 is about the unused data `talking.ts` reads just before it.

**Fix.** With the conversation open and nothing else to say, TALK TO gives:
1. `first time:`, if it has never been said (a question may have opened the conversation);
2. otherwise `asked again:`;
3. otherwise a new platform line: "You are already talking to Rook."

## K22: `opens when` does not stop a question from opening the conversation

**Cause.** `serveThreadDispatch` and `probeThreadClaims` (`packages/story-loader/src/runtime/conversation-threads.ts`) test the first beat's `when` and never `opensWhen`. ADR-320's own acceptance test 14 says such a thread "never opens while its condition is false", and the guide says the same.

**Fix.** Test it in both places. The question then goes to the topic table.

## K40: two values on a `phrase` line

**Cause.** `parseParams` (`packages/chord/src/parser.ts`) looks for another `with`. Words left over at the end of the line are dropped with no error (issue 964).

**Fix.** One `with`, its values joined by `and`, as `emit` and trait settings already do. A second `with` is an error that shows the right form. Words left over on a `phrase` or `refuse` line are an error.

```chord
phrase clock-face with hours = hour and minutes = minute
```

No story outside the elegance corpus passes two values, so nothing is migrated.

## K42: changing somebody's mood from another thing's block

**Cause.** The statement always means the owner of the block. The compiler leaves the check to the running game.

**Fix.** Let it name the person, as four writers tried to:

```chord
create the rude dish
  a thing, singular
  in the Galley

  after the player showing to Slate
    change Slate's mood to angry
    change Slate's feeling toward the player to wary of
    phrase slate-insulted
  end after
```

The short form, `change mood to angry`, stays for a person's own block. In a block whose owner is not a person with a character model, or in a trait that such a thing carries, it is a compile error that shows the named form.

## K45: one open conversation shuts out every other

**Cause.** A conversation is served only when the player is in no other one (`canShareThreadScene`, `ensureThreadScene`). So a question to somebody else falls to the stock "I don't know anything about that." With two conversations on one person, the running one stands aside and the second is never looked at.

**Fix.** Turning to somebody else follows the rules that already hold when a character breaks in (ADR-320 D10a). A `passive` conversation parks. An `assertive` one says its `on parting:` line and parks. A `blocking` one holds. Then the new conversation opens on the same turn. A second conversation on the same person is treated the same way.

## K49: a `when` in an `on` clause is read after the act

**Cause.** An `on` clause's refusals run before the act. The rest of its body, conditions included, runs in `postExecute`, after it. The guide says `on` runs before the action commits. K51 has the same cause: a trait's `on` changes and a thing's own `after` changes happen in one pass, in the order of the clauses.

**Fix, recommended.** Once nothing has refused, run the body of every `on` clause before the act, and every `after` body after it.

```chord
on the player taking
  change the pan to swinging when the weight is in the pan
end on
```

This would then do what it says. It also mends K51.

**What it can break.** A clause that moves the thing the act also moves. In `on the player taking` / `move it to the Pit`, the move wins today; afterwards the taking would win. Such clauses belong in `after`. A rough search of the repository found 141 `on` clauses with a `move` or `remove` in them. That number includes built copies and verbs with no standard act, so the real one is smaller. A census comes before the change.

**The other choice.** Leave the behaviour, and correct the guide to say that a `when` in an `on` body is read after the act.
