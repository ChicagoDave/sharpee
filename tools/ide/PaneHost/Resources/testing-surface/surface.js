"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };

  // packages/platform-browser/src/host-bridge.ts
  function hostChannel(channel) {
    try {
      const host = window.sharpeeHost;
      if (host && typeof host.postMessage === "function") {
        return { postMessage: (body) => host.postMessage(channel, body) };
      }
    } catch {
    }
    try {
      const handler = window.webkit?.messageHandlers?.[channel];
      if (handler && typeof handler.postMessage === "function") return handler;
    } catch {
    }
    return null;
  }
  function postToHost(channel, body) {
    const handler = hostChannel(channel);
    if (!handler) return;
    try {
      handler.postMessage(body);
    } catch {
    }
  }
  var init_host_bridge = __esm({
    "packages/platform-browser/src/host-bridge.ts"() {
      "use strict";
    }
  });

  // packages/branch-tester/src/lens/lens-words.ts
  function examinableClassTitle(kind) {
    return EXAMINABLE_CLASS_TITLES[kind] ?? kind;
  }
  function lensSourceWords(source) {
    return `${source.ownerName} ${LENS_SOURCE_KIND_WORDS[source.kind]}`;
  }
  function singularPluralFixWords(phrase, suggestion) {
    return `the prose says ${JSON.stringify(phrase)}; ${singularPluralFixAction(suggestion)}`;
  }
  function singularPluralFixAction(suggestion) {
    return suggestion.where === "declaration" ? `write \`${suggestion.text}\`` : `add \`${suggestion.text}\` to aka`;
  }
  var EXAMINABLE_CLASS_TITLES, LENS_SOURCE_KIND_WORDS, LENS_SOUNDNESS_FOOTER;
  var init_lens_words = __esm({
    "packages/branch-tester/src/lens/lens-words.ts"() {
      "use strict";
      EXAMINABLE_CLASS_TITLES = {
        "resolved-default": "No text",
        "not-in-scope": "Not answered",
        "singular-plural": "Singular/plural",
        ambiguous: "Ambiguous",
        unclassified: "Unclassified",
        "resolved-described": "Described"
      };
      LENS_SOURCE_KIND_WORDS = {
        description: "description",
        "first-visit": "first-visit text",
        state: "state text"
      };
      LENS_SOUNDNESS_FOOTER = [
        "Each finding was really typed into your story, in the room as it is when a",
        "player first walks in. A clean list is not proof: rooms the check could not",
        "walk to, and text that only shows in other states, were not checked."
      ];
    }
  });

  // tools/ide/web/testing-surface/src/lens.ts
  function lensFindingRowOf(event) {
    const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...row } = event;
    return row;
  }
  function lensSummaryOf(event) {
    const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...summary } = event;
    return summary;
  }
  function lensAbsenceAt(exitCode) {
    return exitCode >= 2 ? "run-stopped-early" : "toolchain-without-lens";
  }
  function lensStatusOf(state) {
    if (state.lensSummary !== void 0) {
      return state.lensSummary.refusal !== void 0 ? { kind: "refused", message: state.lensSummary.refusal } : { kind: "reported", summary: state.lensSummary };
    }
    if (state.lensAbsence !== void 0) return { kind: "absent", absence: state.lensAbsence };
    return state.inFlight ? { kind: "running" } : { kind: "not-run" };
  }
  function lensAbsenceText(absence) {
    return absence === "toolchain-without-lens" ? "This project's Sharpee is too old to check the writing. Update it to see the things your story mentions that a player cannot examine." : "The run stopped before the writing check. The check runs once the tests themselves can run.";
  }
  function openSourcePost(file, line, range) {
    return range === void 0 ? { file, line } : { file, line, column: range.column, length: range.length };
  }
  function lensStripsOf(rows) {
    const strips = [];
    for (const kind of LENS_STRIP_ORDER) {
      const inClass = rows.filter((row) => row.kind === kind);
      if (inClass.length === 0) continue;
      strips.push({
        kind,
        title: examinableClassTitle(kind),
        listed: inClass.filter((row) => row.thing),
        notAThing: inClass.filter((row) => !row.thing).length
      });
    }
    return strips;
  }
  function lensWriteRowsOf(rows) {
    return lensStripsOf(rows).filter((strip) => LENS_WRITE_KINDS.includes(strip.kind)).flatMap((strip) => strip.listed);
  }
  function lensFoldStripsOf(rows) {
    return lensStripsOf(rows).map((strip) => LENS_WRITE_KINDS.includes(strip.kind) ? { ...strip, listed: [] } : strip).filter((strip) => strip.listed.length + strip.notAThing > 0);
  }
  function lensHeaderSummary(status, rows) {
    switch (status.kind) {
      case "refused":
        return "refused";
      case "absent":
        return "not run";
      case "running":
        return "running\u2026";
      case "not-run":
        return "not run yet";
      case "reported": {
        const write = lensWriteRowsOf(rows).length;
        return write === 0 ? "nothing to write" : `${write} to write`;
      }
    }
  }
  function lensFoldText(rows) {
    const counts = lensFoldStripsOf(rows).map((strip) => `${strip.listed.length + strip.notAThing} ${strip.title.toLowerCase()}`);
    return [...counts, "what the lens didn't check"].join(" \xB7 ");
  }
  function lensFixOffer(row) {
    if (row.kind !== "singular-plural" || row.fix === void 0) return null;
    return { label: row.fix.label, fix: row.fix };
  }
  function applyFixPost(fix) {
    return { label: fix.label, edits: fix.edits.map((edit) => ({ span: { ...edit.span }, text: edit.text })) };
  }
  function lensSourceRequest(source) {
    if (source.at !== void 0 && source.length !== void 0) {
      return { file: source.at.file ?? null, line: source.at.line, range: { column: source.at.column, length: source.length } };
    }
    if (source.span === null) return null;
    return { file: source.span.file ?? null, line: source.span.line };
  }
  function lensSourceLabel(source) {
    const request = lensSourceRequest(source);
    return request === null ? lensSourceWords(source) : `${lensSourceWords(source)} \xB7 line ${request.line}`;
  }
  function lensCardRequest(row) {
    const located = row.sources.find((source) => source.at !== void 0 && source.length !== void 0);
    if (located !== void 0) return lensSourceRequest(located);
    for (const source of row.sources) {
      const request = lensSourceRequest(source);
      if (request !== null) return request;
    }
    return null;
  }
  function lensDescriptionRequest(row) {
    if (row.kind !== "resolved-default" || row.targetSpan === void 0 || row.targetSpan === null) return null;
    return { file: row.targetSpan.file ?? null, line: row.targetSpan.line };
  }
  function lensSoundnessLines(summary) {
    const lines = [`seed ${summary.seed} \xB7 budget ${summary.maxSeconds} s`];
    const reach = summary.reach;
    if (reach !== void 0) {
      const stopped = reach.stoppedBy === "budget" ? "the time budget ran out" : "every route typed";
      lines[0] += ` \xB7 ${stopped}`;
      lines.push(`rooms reached ${reach.roomsReached} of ${reach.roomsDeclared} declared`);
      for (const room of reach.unreached) lines.push(`not reached: ${room.room} \u2014 ${room.reason}`);
    }
    lines.push(LENS_SOUNDNESS_FOOTER.join(" "));
    return lines;
  }
  function lensCardLines(row) {
    const resolved = row.resolvedForm !== void 0 ? `  (${JSON.stringify(row.resolvedForm)} resolves)` : "";
    const target = row.target !== void 0 ? `  \u2192 ${row.target}` : "";
    const lines = {
      phrase: `${JSON.stringify(row.phrase)}${resolved}${target}`,
      badge: examinableClassTitle(row.kind),
      rooms: `in ${row.rooms.map((room) => room.room).join(", ")}`
    };
    return row.suggestion !== void 0 ? { ...lines, fix: singularPluralFixWords(row.phrase, row.suggestion) } : lines;
  }
  var LENS_STRIP_ORDER, LENS_WRITE_KINDS, LENS_NOTHING_TO_WRITE, LENS_NEVER_GATES;
  var init_lens = __esm({
    "tools/ide/web/testing-surface/src/lens.ts"() {
      "use strict";
      init_lens_words();
      LENS_STRIP_ORDER = ["resolved-default", "singular-plural", "not-in-scope", "ambiguous", "unclassified"];
      LENS_WRITE_KINDS = ["resolved-default", "singular-plural"];
      LENS_NOTHING_TO_WRITE = "Nothing to write. Everything your story mentions has its own description, and every name has both its singular and its plural.";
      LENS_NEVER_GATES = "never fails a run";
    }
  });

  // tools/ide/web/testing-surface/src/derived.ts
  function derivedRowOf(event) {
    return {
      label: event.label,
      span: event.span,
      status: event.status,
      ...event.shape !== void 0 ? { shape: event.shape } : {},
      ...event.detail !== void 0 ? { detail: event.detail } : {},
      ...event.failure !== void 0 ? { failure: event.failure } : {},
      ...event.command !== void 0 ? { command: event.command } : {},
      ...event.arranged !== void 0 ? { arranged: event.arranged } : {}
    };
  }
  function derivedSummaryOf(event) {
    return { branches: event.branches, endings: event.endings, rooms: event.rooms };
  }
  function subjectOf(label) {
    const at = label.indexOf(LABEL_SEPARATOR);
    return at < 0 ? label : label.slice(0, at);
  }
  function restOf(label) {
    const at = label.indexOf(LABEL_SEPARATOR);
    return at < 0 ? label : label.slice(at + LABEL_SEPARATOR.length);
  }
  function groupDerivedRows(rows) {
    const failures = [];
    const subjects = /* @__PURE__ */ new Map();
    const shapes = /* @__PURE__ */ new Map();
    let passed = 0;
    let failed2 = 0;
    let skipped = 0;
    let errors = 0;
    for (const row of rows) {
      switch (row.status) {
        case "passed": {
          passed += 1;
          const subject = subjectOf(row.label);
          const list = subjects.get(subject) ?? [];
          list.push(row);
          subjects.set(subject, list);
          break;
        }
        case "failed":
          failed2 += 1;
          failures.push(row);
          break;
        case "error":
          errors += 1;
          failures.push(row);
          break;
        case "skipped": {
          skipped += 1;
          const shape = row.shape ?? "skipped";
          const list = shapes.get(shape) ?? [];
          list.push(row);
          shapes.set(shape, list);
          break;
        }
      }
    }
    return {
      failures,
      subjects: [...subjects].map(([subject, list]) => ({ subject, rows: list })),
      shapes: [...shapes].map(([shape, list]) => ({ shape, rows: list })),
      passed,
      failed: failed2,
      skipped,
      errors
    };
  }
  function siteLabel(span2) {
    if (!span2) return void 0;
    return span2.file !== void 0 ? `${span2.file}:${span2.line}` : `line ${span2.line}`;
  }
  function endingSiteLabel(gap) {
    if (gap.line === null) return void 0;
    return gap.file !== null ? `${gap.file}:${gap.line}` : `line ${gap.line}`;
  }
  var LABEL_SEPARATOR;
  var init_derived = __esm({
    "tools/ide/web/testing-surface/src/derived.ts"() {
      "use strict";
      LABEL_SEPARATOR = " \xB7 ";
    }
  });

  // packages/branch-tester/src/claims/claim-report.ts
  function claimTitle(row) {
    return row.name;
  }
  function claimVerdictWord(row) {
    return row.verdict.toUpperCase();
  }
  function claimSentence(row) {
    const unreached = row.floored ? "not reached by any line; " : "";
    switch (row.settledBy) {
      case "line": {
        const broken = (row.locks ?? []).filter((lock) => lock.outcome !== "held").map((lock) => `; its lock on line "${lock.label}" at turn ${lock.turn} is NOT held there`).join("");
        return `by line "${row.line?.label}" at turn ${row.line?.turn}${broken}`;
      }
      case "witness":
        return `${unreached}${row.floored ? "by walk " : ""}at depth ${row.depth}: ${row.witness?.join(" / ")}`;
      case "exhaustion":
        return `${unreached}no reachable state under its set satisfies it (${row.set})`;
      case "budget": {
        if (row.stopped?.reason === "start-outside-set") {
          return `${unreached}the walk never entered its set: the player starts in a room the set does not name, and no command the set allows leads into one it does (${row.set})`;
        }
        const stopped = row.stopped ? `${row.stopped.reason} after ${row.stopped.states} states` : "a budget";
        const cost = row.inertInSet > 0 ? `its set carries ${row.thingsInSet} things, ${row.inertInSet} of which the claim's rules never reach; each independent thing doubles the states to exhaust` : `its set carries ${row.thingsInSet} things, and each independent thing doubles the states to exhaust`;
        return `${unreached}the walk stopped at ${stopped}; ${cost}`;
      }
    }
  }
  function claimLockLine(name, lock) {
    const where = `line "${lock.label}" at turn ${lock.turn}`;
    if (lock.outcome === "held") return `  lock "${name}" at ${where} \u2014 held there`;
    if (lock.outcome === "not-held") return `  lock "${name}" at ${where} \u2014 NOT held there: ${lock.message}`;
    return `  lock "${name}" at ${where} \u2014 lock-unknown-claim: the fragment declares no claim of that name`;
  }
  function claimsRatioLine(summary) {
    return `claims: ${summary.held} of ${summary.declared} held${summary.unproven ? `, ${summary.unproven} unproven` : ""}${summary.seed !== void 0 ? ` (seed ${summary.seed})` : ""}`;
  }
  function claimsPendingLine(arrived) {
    return `claims: ${arrived} so far`;
  }
  function claimCounts(summary, rows) {
    const countOf = (verdict) => summary !== void 0 ? summary[verdict] : rows.filter((row) => row.verdict === verdict).length;
    return ["held", "unproven"].map((verdict) => ({ verdict, count: countOf(verdict), text: `${countOf(verdict)} ${verdict}` })).filter((entry) => entry.count > 0);
  }
  var init_claim_report = __esm({
    "packages/branch-tester/src/claims/claim-report.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/claims.ts
  function claimRowOf(event) {
    const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...row } = event;
    return row;
  }
  function claimsSummaryOf(event) {
    const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...summary } = event;
    return summary;
  }
  function claimsHeaderText(summary, rows) {
    return summary ? claimsRatioLine(summary) : claimsPendingLine(rows.length);
  }
  function claimsCountsOf(summary, rows) {
    return claimCounts(summary, rows);
  }
  function claimNameText(row) {
    return claimTitle(row);
  }
  function claimBadgeText(row) {
    return claimVerdictWord(row);
  }
  function claimWhyText(row) {
    return claimSentence(row);
  }
  function claimLockText(row, lock) {
    return claimLockLine(row.name, lock).trimStart();
  }
  function claimLockVisit(lock) {
    return { lineId: lock.lineId, ...lock.cardId !== void 0 ? { cardId: lock.cardId } : {} };
  }
  var init_claims = __esm({
    "tools/ide/web/testing-surface/src/claims.ts"() {
      "use strict";
      init_claim_report();
    }
  });

  // tools/ide/web/testing-surface/src/log-tabs.ts
  function failureRowsOf(rows) {
    return rows.filter((row) => failed(row) || hasStatus(row, "unreached"));
  }
  function linesStateOf(rows) {
    const failing = rows.filter(failed).length;
    if (failing > 0) return { text: failText(failing), className: FAIL };
    const unreached = rows.filter((row) => hasStatus(row, "unreached")).length;
    if (unreached > 0) return { text: `${unreached} not reached`, className: WARN };
    const passing = rows.filter((row) => hasStatus(row, "passed")).length;
    return { text: passing > 0 ? `${passing} pass` : "", className: PASS };
  }
  function logTabsOf(run, rows) {
    const tabs = [];
    const add = (id, state, counts, holdsFailure) => {
      tabs.push({
        id,
        title: TITLES[id],
        state,
        counts: counts.filter(([text3]) => text3.length > 0).map(([text3, className]) => ({ text: text3, className })),
        holdsFailure
      });
    };
    add("lines", linesStateOf(rows), [], rows.some(failed));
    if (run.claims.length > 0 || run.claimsSummary !== void 0) {
      const countClass = { held: PASS, unproven: QUIET };
      const header = claimsHeaderText(run.claimsSummary, run.claims).replace(/^claims:\s*/, "");
      const allHeld = run.claims.every((claim) => claim.verdict === "held");
      const broken = run.claims.reduce(
        (count, claim) => count + (claim.locks ?? []).filter((lock) => lock.outcome !== "held").length,
        0
      );
      const state = broken > 0 ? { text: `${broken} lock${broken === 1 ? "" : "s"} broken`, className: FAIL } : run.claimsSummary !== void 0 ? { text: `${run.claimsSummary.held} of ${run.claimsSummary.declared} held`, className: allHeld ? PASS : QUIET } : { text: `${run.claims.length} so far`, className: QUIET };
      add(
        "claims",
        state,
        run.claimsSummary !== void 0 ? [[header, allHeld ? PASS : QUIET]] : claimsCountsOf(run.claimsSummary, run.claims).map((entry) => [entry.text, countClass[entry.verdict]]),
        broken > 0
      );
    }
    if (run.derived.length > 0 || run.derivedSummary !== void 0) {
      const groups = groupDerivedRows(run.derived);
      const failing = groups.failed + groups.errors;
      const counts = [];
      if (groups.passed > 0) counts.push([`${groups.passed} pass`, PASS]);
      if (groups.failed > 0) counts.push([`${groups.failed} fail`, FAIL]);
      if (groups.errors > 0) counts.push([`${groups.errors} error${groups.errors === 1 ? "" : "s"}`, FAIL]);
      if (groups.skipped > 0) counts.push([`${groups.skipped} skipped`, QUIET]);
      if (run.derivedStale === true) counts.push(["story rebuilt since \u2014 unverified", QUIET]);
      const state = failing > 0 ? { text: failText(failing), className: FAIL } : groups.passed > 0 ? { text: `${groups.passed} pass`, className: PASS } : { text: groups.skipped > 0 ? `${groups.skipped} skipped` : "", className: QUIET };
      add("derived", state, counts, failing > 0);
    }
    if (run.derivedSummary !== void 0) {
      const { endings, rooms } = run.derivedSummary;
      const parts = [];
      if (endings.declared > 0) parts.push(`endings ${endings.reached}/${endings.declared}`);
      if (rooms.declared > 0) parts.push(`rooms ${rooms.entered}/${rooms.declared}`);
      const short = endings.reached < endings.declared ? `endings ${endings.reached}/${endings.declared}` : rooms.entered < rooms.declared ? `rooms ${rooms.entered}/${rooms.declared}` : void 0;
      const state = short !== void 0 ? { text: short, className: INFO } : { text: parts.length > 0 ? "complete" : "", className: PASS };
      if (run.derivedStale === true) parts.push("story rebuilt since \u2014 unverified");
      add("coverage", state, [[parts.join(" \xB7 "), QUIET]], false);
    }
    const lens = lensStatusOf(run);
    if (lens.kind === "refused" || lens.kind === "reported" || lens.kind === "absent") {
      const summary = lensHeaderSummary(lens, run.lensFindings);
      const toWrite = lens.kind === "reported" && lensWriteRowsOf(run.lensFindings).length > 0;
      const nothing = lens.kind === "reported" && !toWrite;
      add(
        "lens",
        { text: nothing ? NO_SUGGESTIONS : summary, className: toWrite ? WARN : QUIET },
        [[summary, toWrite ? WARN : QUIET]],
        false
      );
    }
    return tabs;
  }
  function walkTabAfter(previousStop, stop, asked) {
    if (stop === previousStop) return asked;
    return stop === void 0 ? void 0 : "derived";
  }
  function selectedLogTab(tabs, choice) {
    if (tabs.length === 0) throw new Error("selectedLogTab: the log has no tabs");
    if (choice !== void 0 && tabs.some((tab) => tab.id === choice)) return choice;
    return (tabs.find((tab) => tab.holdsFailure) ?? tabs[0]).id;
  }
  var TITLES, PASS, FAIL, WARN, INFO, QUIET, NO_SUGGESTIONS, failed, hasStatus, failText;
  var init_log_tabs = __esm({
    "tools/ide/web/testing-surface/src/log-tabs.ts"() {
      "use strict";
      init_claims();
      init_derived();
      init_lens();
      TITLES = {
        lines: "Lines",
        claims: "Claims",
        derived: "Story rules",
        coverage: "Coverage",
        lens: "Writing"
      };
      PASS = "ts-count-pass";
      FAIL = "ts-count-fail";
      WARN = "ts-count-warn";
      INFO = "ts-count-info";
      QUIET = "ts-count-skip";
      NO_SUGGESTIONS = "no suggestions";
      failed = (row) => row.kind === "result" && (row.result.status === "failed" || row.result.status === "error");
      hasStatus = (row, status) => row.kind === "result" && row.result.status === status;
      failText = (count) => `${count} fail${count === 1 ? "s" : ""}`;
    }
  });

  // packages/ide-protocol/src/compose-diagnostics.ts
  function isObject(v) {
    return typeof v === "object" && v !== null;
  }
  function isSpan(v) {
    if (!isObject(v)) return false;
    return typeof v.line === "number" && typeof v.column === "number" && typeof v.endLine === "number" && typeof v.endColumn === "number";
  }
  function isComposeFix(v) {
    if (!isObject(v)) return false;
    return typeof v.label === "string" && Array.isArray(v.edits) && v.edits.length > 0 && v.edits.every((e) => isObject(e) && isSpan(e.span) && typeof e.text === "string");
  }
  var init_compose_diagnostics = __esm({
    "packages/ide-protocol/src/compose-diagnostics.ts"() {
      "use strict";
    }
  });

  // packages/ide-protocol/src/run-events.ts
  function isObject2(v) {
    return typeof v === "object" && v !== null;
  }
  function isStringArray(v) {
    return Array.isArray(v) && v.every((entry) => typeof entry === "string");
  }
  function hasEnvelopeAndType(v, type) {
    return v.schemaVersion === RUN_EVENT_SCHEMA_VERSION && v.type === type && typeof v.seq === "number" && typeof v.elapsedMs === "number";
  }
  function isRunStartEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "run-start") && (value.mode === "tests" || value.mode === "chain" || value.mode === "tree" || value.mode === "explore") && (value.transcriptCount === void 0 || typeof value.transcriptCount === "number");
  }
  function isPhaseEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "phase") && (value.name === "compile" || value.name === "load" || value.name === "assemble" || value.name === "execute") && (value.status === "started" || value.status === "finished") && (value.detail === void 0 || typeof value.detail === "string");
  }
  function isTranscriptStartEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "transcript-start") && typeof value.file === "string" && (value.label === void 0 || typeof value.label === "string") && typeof value.index === "number" && (value.commandCount === void 0 || typeof value.commandCount === "number") && (value.parent === void 0 || typeof value.parent === "string") && (value.replayed === void 0 || typeof value.replayed === "boolean") && (value.world === void 0 || isWorldSnapshot(value.world));
  }
  function isCommandResultEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "command-result") && typeof value.file === "string" && typeof value.line === "number" && typeof value.input === "string" && typeof value.passed === "boolean" && typeof value.expectedFailure === "boolean" && typeof value.skipped === "boolean" && (value.cardId === void 0 || typeof value.cardId === "string") && (value.error === void 0 || typeof value.error === "string") && (value.actualOutput === void 0 || typeof value.actualOutput === "string") && (value.turn === void 0 || typeof value.turn === "number") && (value.ending === void 0 || value.ending === "victory" || value.ending === "defeat" || value.ending === "quit") && (value.failure === void 0 || typeof value.failure === "string") && (value.world === void 0 || isWorldSnapshot(value.world)) && (value.assertionResults === void 0 || isAssertionOutcomeArray(value.assertionResults)) && (value.cause === void 0 || isCommandCause(value.cause));
  }
  function isCommandCause(value) {
    if (!isObject2(value)) return false;
    return (value.kind === "placed-nowhere" || value.kind === "not-wearable") && typeof value.entity === "string" && typeof value.name === "string" && typeof value.word === "string" && typeof value.says === "string" && typeof value.fix === "string";
  }
  function isAssertionOutcomeArray(value) {
    return Array.isArray(value) && value.every(
      (entry) => isObject2(entry) && typeof entry.description === "string" && typeof entry.passed === "boolean" && (entry.message === void 0 || typeof entry.message === "string")
    );
  }
  function isWorldEntityRef(value) {
    if (!isObject2(value)) return false;
    return typeof value.name === "string" && typeof value.token === "string";
  }
  function isWorldSnapshot(value) {
    if (!isObject2(value)) return false;
    return (value.location === void 0 || isWorldEntityRef(value.location)) && Array.isArray(value.inventory) && value.inventory.every(isWorldEntityRef);
  }
  function isTranscriptEndEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "transcript-end") && typeof value.file === "string" && (value.status === "passed" || value.status === "failed" || value.status === "error" || value.status === "unreached" || value.status === "skipped") && typeof value.passed === "number" && typeof value.failed === "number" && typeof value.expectedFailures === "number" && typeof value.skipped === "number" && typeof value.duration === "number" && (value.errorMessage === void 0 || typeof value.errorMessage === "string") && (value.blockedBy === void 0 || typeof value.blockedBy === "string");
  }
  function isBudgetUse(value) {
    if (!isObject2(value)) return false;
    return (value.unit === "states" || value.unit === "seconds" || value.unit === "depth" || value.unit === "commands") && typeof value.spent === "number" && typeof value.limit === "number";
  }
  function isProgressEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "progress") && (value.scope === "commands" || value.scope === "transcripts" || value.scope === "nodes" || value.scope === "states") && typeof value.done === "number" && (value.total === void 0 || typeof value.total === "number") && (value.budgets === void 0 || Array.isArray(value.budgets) && value.budgets.every(isBudgetUse));
  }
  function isCoveragePoint(value) {
    if (!isObject2(value)) return false;
    return typeof value.name === "string" && typeof value.fired === "number" && (value.classes === void 0 || isStringArray(value.classes)) && (value.observed === void 0 || isStringArray(value.observed)) && (value.unobserved === void 0 || isStringArray(value.unobserved));
  }
  function isCoverageEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "coverage") && Array.isArray(value.points) && value.points.every(isCoveragePoint) && typeof value.pointsFired === "number" && typeof value.pointsNeverFired === "number" && typeof value.classesUnobserved === "number";
  }
  function isSpan2(value) {
    if (!isObject2(value)) return false;
    return (value.file === void 0 || typeof value.file === "string") && typeof value.line === "number" && typeof value.column === "number" && typeof value.endLine === "number" && typeof value.endColumn === "number";
  }
  function isSpanOrNull(value) {
    return value === null || isSpan2(value);
  }
  function isDerivedBranchStatus(value) {
    return value === "passed" || value === "failed" || value === "skipped" || value === "error";
  }
  function isDerivedBranchEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "derived-branch") && typeof value.label === "string" && "span" in value && isSpanOrNull(value.span) && isDerivedBranchStatus(value.status) && (value.shape === void 0 || typeof value.shape === "string") && (value.detail === void 0 || typeof value.detail === "string") && (value.failure === void 0 || typeof value.failure === "string") && (value.command === void 0 || typeof value.command === "string") && (value.arranged === void 0 || isStringArray(value.arranged));
  }
  function isDerivedBranchGap(value) {
    if (!isObject2(value)) return false;
    return typeof value.label === "string" && (value.status === "skipped" || value.status === "error") && (value.shape === void 0 || typeof value.shape === "string") && (value.detail === void 0 || typeof value.detail === "string") && "span" in value && isSpanOrNull(value.span);
  }
  function isDerivedEndingGap(value) {
    if (!isObject2(value)) return false;
    return (value.id === null || typeof value.id === "string") && (value.statement === "win" || value.statement === "lose" || value.statement === "kill") && (value.line === null || typeof value.line === "number") && (value.file === null || typeof value.file === "string");
  }
  function isDerivedRunSummaryEvent(value) {
    if (!isObject2(value)) return false;
    if (!hasEnvelopeAndType(value, "derived-summary")) return false;
    const { branches, endings, rooms } = value;
    if (!isObject2(branches) || !isObject2(endings) || !isObject2(rooms)) return false;
    return typeof branches.declared === "number" && typeof branches.exercised === "number" && typeof branches.passed === "number" && typeof branches.failed === "number" && Array.isArray(branches.gaps) && branches.gaps.every(isDerivedBranchGap) && typeof endings.declared === "number" && typeof endings.reached === "number" && Array.isArray(endings.unreached) && endings.unreached.every(isDerivedEndingGap) && Array.isArray(endings.unnamed) && endings.unnamed.every(isDerivedEndingGap) && typeof rooms.declared === "number" && typeof rooms.entered === "number" && isStringArray(rooms.unentered);
  }
  function isClaimLock(value) {
    if (!isObject2(value)) return false;
    return typeof value.lineId === "string" && typeof value.label === "string" && typeof value.turn === "number" && (value.cardId === void 0 || typeof value.cardId === "string") && (value.outcome === "held" || value.outcome === "not-held" || value.outcome === "unknown-claim") && (value.message === void 0 || typeof value.message === "string");
  }
  function isClaimResultEvent(value) {
    if (!isObject2(value)) return false;
    const line = value.line;
    const stopped = value.stopped;
    return hasEnvelopeAndType(value, "claim-result") && typeof value.name === "string" && typeof value.kind === "string" && (value.verdict === "held" || value.verdict === "unproven") && (value.settledBy === "line" || value.settledBy === "witness" || value.settledBy === "exhaustion" || value.settledBy === "budget") && typeof value.set === "string" && typeof value.thingsInSet === "number" && typeof value.inertInSet === "number" && (line === void 0 || isObject2(line) && typeof line.id === "string" && typeof line.label === "string" && typeof line.turn === "number") && (value.witness === void 0 || isStringArray(value.witness)) && (value.depth === void 0 || typeof value.depth === "number") && (stopped === void 0 || isObject2(stopped) && typeof stopped.reason === "string" && typeof stopped.states === "number") && typeof value.floored === "boolean" && (value.locks === void 0 || Array.isArray(value.locks) && value.locks.every(isClaimLock));
  }
  function isClaimsSummaryEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "claims-summary") && typeof value.source === "string" && typeof value.declared === "number" && typeof value.held === "number" && typeof value.unproven === "number" && typeof value.walks === "number" && typeof value.totalWalkMs === "number" && (value.seed === void 0 || typeof value.seed === "number") && typeof value.floored === "boolean";
  }
  function isSingularPluralSuggestion(value) {
    return isObject2(value) && (value.where === "declaration" || value.where === "aka") && typeof value.text === "string" && value.text.length > 0;
  }
  function isExaminableKind(value) {
    return typeof value === "string" && EXAMINABLE_KINDS.includes(value);
  }
  function isLensFindingSource(value) {
    if (!isObject2(value)) return false;
    return (value.key === null || typeof value.key === "string") && (value.kind === "description" || value.kind === "first-visit" || value.kind === "state") && (value.ownerId === null || typeof value.ownerId === "string") && typeof value.ownerName === "string" && "span" in value && isSpanOrNull(value.span) && isPhrasePlace(value.at, value.length);
  }
  function isPhrasePlace(at, length) {
    if (at === void 0 && length === void 0) return true;
    return isSpan2(at) && typeof length === "number" && Number.isInteger(length) && length > 0;
  }
  function isLensRoomRef(value) {
    return isObject2(value) && typeof value.roomId === "string" && typeof value.room === "string";
  }
  function isUnreachedRoom(value) {
    return isObject2(value) && typeof value.roomId === "string" && typeof value.room === "string" && typeof value.reason === "string";
  }
  function isLensReach(value) {
    if (!isObject2(value)) return false;
    return typeof value.roomsReached === "number" && typeof value.roomsDeclared === "number" && Array.isArray(value.unreached) && value.unreached.every(isUnreachedRoom) && typeof value.commandsTyped === "number" && typeof value.ms === "number" && typeof value.maxSeconds === "number" && (value.stoppedBy === "every-route" || value.stoppedBy === "budget");
  }
  function isCountMap(value) {
    return isObject2(value) && Object.values(value).every((count) => typeof count === "number");
  }
  function isLensFindingEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "lens-finding") && value.lens === "examinable" && typeof value.phrase === "string" && isExaminableKind(value.kind) && typeof value.detail === "string" && typeof value.thing === "boolean" && (value.target === void 0 || typeof value.target === "string") && (value.targetId === void 0 || typeof value.targetId === "string") && (value.targetSpan === void 0 || isSpanOrNull(value.targetSpan)) && (value.resolvedForm === void 0 || typeof value.resolvedForm === "string") && (value.suggestion === void 0 || isSingularPluralSuggestion(value.suggestion)) && (value.fix === void 0 || isComposeFix(value.fix)) && Array.isArray(value.sources) && value.sources.every(isLensFindingSource) && Array.isArray(value.rooms) && value.rooms.every(isLensRoomRef);
  }
  function isLensSummaryEvent(value) {
    if (!isObject2(value)) return false;
    if (!(hasEnvelopeAndType(value, "lens-summary") && value.lens === "examinable" && typeof value.seed === "number" && typeof value.maxSeconds === "number")) return false;
    const measured = value.reach !== void 0 || value.phrasesExecuted !== void 0 || value.counts !== void 0;
    if (value.refusal !== void 0) return typeof value.refusal === "string" && !measured;
    return isLensReach(value.reach) && typeof value.phrasesExecuted === "number" && isCountMap(value.counts);
  }
  function isRunEndEvent(value) {
    if (!isObject2(value)) return false;
    return hasEnvelopeAndType(value, "run-end") && typeof value.totalPassed === "number" && typeof value.totalFailed === "number" && typeof value.totalExpectedFailures === "number" && typeof value.totalSkipped === "number" && typeof value.totalErrors === "number" && typeof value.totalUnreached === "number" && typeof value.totalDuration === "number" && typeof value.exitCode === "number";
  }
  function isRunEvent(value) {
    return isRunStartEvent(value) || isPhaseEvent(value) || isTranscriptStartEvent(value) || isCommandResultEvent(value) || isTranscriptEndEvent(value) || isProgressEvent(value) || isCoverageEvent(value) || isDerivedBranchEvent(value) || isDerivedRunSummaryEvent(value) || isClaimResultEvent(value) || isClaimsSummaryEvent(value) || isLensFindingEvent(value) || isLensSummaryEvent(value) || isRunEndEvent(value);
  }
  var RUN_EVENT_SCHEMA_VERSION, EXAMINABLE_KINDS;
  var init_run_events = __esm({
    "packages/ide-protocol/src/run-events.ts"() {
      "use strict";
      init_compose_diagnostics();
      RUN_EVENT_SCHEMA_VERSION = 2;
      EXAMINABLE_KINDS = ["resolved-described", "resolved-default", "not-in-scope", "singular-plural", "ambiguous", "unclassified"];
    }
  });

  // tools/ide/web/testing-surface/src/run.ts
  function firstFailureText(failure) {
    return failure.where !== void 0 ? `${failure.where} \u2014 ${failure.message}` : failure.message;
  }
  function createRunState() {
    return {
      inFlight: false,
      results: /* @__PURE__ */ new Map(),
      labels: /* @__PURE__ */ new Map(),
      pendingCommands: /* @__PURE__ */ new Map(),
      replaying: /* @__PURE__ */ new Set(),
      derived: [],
      claims: [],
      lensFindings: []
    };
  }
  function clearLens(state) {
    state.lensFindings = [];
    delete state.lensSummary;
    delete state.lensAbsence;
  }
  function beginRun(state) {
    state.inFlight = true;
    state.results.clear();
    state.labels.clear();
    state.pendingCommands.clear();
    state.replaying.clear();
    state.derived = [];
    delete state.derivedSummary;
    state.claims = [];
    delete state.claimsSummary;
    clearLens(state);
    delete state.tally;
    delete state.note;
    delete state.baseline;
    delete state.derivedStale;
  }
  function stemOf(file) {
    const base = file.split("/").at(-1) ?? file;
    return base.replace(/\.transcript$/, "");
  }
  function foldRunLine(state, text3) {
    const trimmed = text3.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return;
    }
    if (!isRunEvent(parsed)) return;
    fold(state, parsed);
  }
  function fold(state, event) {
    switch (event.type) {
      case "transcript-start": {
        if (event.replayed === true) state.replaying.add(event.file);
        else state.replaying.delete(event.file);
        if (event.label !== void 0) state.labels.set(stemOf(event.file), event.label);
        return;
      }
      case "command-result": {
        if (state.replaying.has(event.file)) return;
        const stem = stemOf(event.file);
        const failureMessage = event.failure ?? event.error;
        const outcome = {
          input: event.input,
          passed: event.passed,
          skipped: event.skipped,
          assertions: (event.assertionResults ?? []).map((entry) => ({
            description: entry.description,
            passed: entry.passed,
            ...entry.message !== void 0 ? { message: entry.message } : {}
          })),
          ...failureMessage !== void 0 && !event.passed ? { failure: failureMessage } : {},
          ...event.actualOutput !== void 0 && event.actualOutput.length > 0 ? { output: event.actualOutput } : {},
          ...event.cause !== void 0 && !event.passed ? { cause: event.cause } : {},
          ...event.cardId !== void 0 ? { cardId: event.cardId } : {}
        };
        const pending = state.pendingCommands.get(stem) ?? [];
        pending.push(outcome);
        state.pendingCommands.set(stem, pending);
        if (event.passed || event.skipped) return;
        const existing = state.results.get(stem);
        if (existing?.firstFailure !== void 0) {
          existing.moreFailures += 1;
          return;
        }
        const message = failureMessage ?? "failed";
        const where = event.turn !== void 0 ? `turn ${event.turn}` : event.line > 0 ? `line ${event.line}` : void 0;
        const label = state.labels.get(stem);
        state.results.set(stem, {
          status: "failed",
          passed: 0,
          failed: 1,
          commands: [],
          firstFailure: {
            ...where !== void 0 ? { where } : {},
            message,
            command: pending.length - 1,
            ...event.cardId !== void 0 ? { cardId: event.cardId } : {}
          },
          moreFailures: existing?.moreFailures ?? 0,
          ...label !== void 0 ? { label } : {}
        });
        return;
      }
      case "transcript-end": {
        if (state.replaying.has(event.file)) {
          state.replaying.delete(event.file);
          state.pendingCommands.delete(stemOf(event.file));
          return;
        }
        const stem = stemOf(event.file);
        const partial = state.results.get(stem);
        const result = {
          status: event.status,
          passed: event.passed,
          failed: event.failed,
          commands: state.pendingCommands.get(stem) ?? [],
          moreFailures: Math.max(0, event.failed - 1)
        };
        state.pendingCommands.delete(stem);
        const label = state.labels.get(stem);
        if (label !== void 0) result.label = label;
        if (partial?.firstFailure !== void 0) result.firstFailure = partial.firstFailure;
        else if (event.status === "error" && event.errorMessage !== void 0) {
          result.firstFailure = { message: event.errorMessage };
        } else if (event.status === "unreached") {
          const blocker = event.blockedBy !== void 0 ? stemOf(event.blockedBy) : void 0;
          result.firstFailure = {
            message: blocker !== void 0 ? `blocked by ${state.labels.get(blocker) ?? blocker}` : "blocked by an ancestor"
          };
        }
        state.results.set(stem, result);
        return;
      }
      case "run-end": {
        state.inFlight = false;
        let cardsPassed = 0;
        let cardsFailed = 0;
        let assertionsPassed = 0;
        let assertionsFailed = 0;
        let errors = 0;
        let unreached = 0;
        for (const result of state.results.values()) {
          if (result.status === "error") errors += 1;
          else if (result.status === "unreached") unreached += 1;
          for (const command of result.commands) {
            if (command.skipped) continue;
            if (command.passed) cardsPassed += 1;
            else cardsFailed += 1;
            for (const assertion of command.assertions) {
              if (assertion.passed) assertionsPassed += 1;
              else assertionsFailed += 1;
            }
          }
        }
        state.tally = {
          cardsPassed,
          cardsFailed,
          assertionsPassed,
          assertionsFailed,
          errors,
          unreached
        };
        if (state.derived.length > 0) {
          const rules = { passed: 0, failed: 0, skipped: 0, errors: 0 };
          for (const row of state.derived) {
            if (row.status === "passed") rules.passed += 1;
            else if (row.status === "failed") rules.failed += 1;
            else if (row.status === "skipped") rules.skipped += 1;
            else rules.errors += 1;
          }
          state.tally.rules = rules;
        }
        if (state.lensSummary === void 0) state.lensAbsence = lensAbsenceAt(event.exitCode);
        return;
      }
      case "derived-branch": {
        state.derived.push(derivedRowOf(event));
        return;
      }
      case "derived-summary": {
        state.derivedSummary = derivedSummaryOf(event);
        return;
      }
      case "claim-result": {
        state.claims.push(claimRowOf(event));
        return;
      }
      case "claims-summary": {
        state.claimsSummary = claimsSummaryOf(event);
        return;
      }
      case "lens-finding": {
        state.lensFindings.push(lensFindingRowOf(event));
        return;
      }
      case "lens-summary": {
        state.lensSummary = lensSummaryOf(event);
        return;
      }
      default:
        return;
    }
  }
  function resetRun(state) {
    state.inFlight = false;
    state.results.clear();
    state.labels.clear();
    state.pendingCommands.clear();
    state.replaying.clear();
    state.derived = [];
    delete state.derivedSummary;
    state.claims = [];
    delete state.claimsSummary;
    clearLens(state);
    delete state.tally;
    delete state.note;
    delete state.baseline;
    delete state.derivedStale;
  }
  function finishRun(state, ok, note) {
    state.inFlight = false;
    const nothingRan = state.results.size === 0 && state.derived.length === 0;
    if (!ok && (state.tally === void 0 || nothingRan)) {
      state.note = note ?? "The run ended without completing its stream.";
    }
  }
  function runRowsOf(state, lines) {
    const byId = new Map(lines.map((line) => [line.id, line]));
    const rows = [];
    for (const [lineId, result] of state.results) {
      const label = byId.get(lineId)?.label ?? result.label ?? lineId;
      rows.push({ kind: "result", lineId, label, result });
    }
    for (const line of lines) {
      if (state.results.has(line.id)) continue;
      const why = line.pending ? "pending branch" : state.inFlight ? "running\u2026" : "not run yet";
      rows.push({ kind: "unrun", lineId: line.id, label: line.label, why });
    }
    return rows;
  }
  function runRowVisitTarget(row) {
    if (row.kind !== "result") return void 0;
    if (row.result.status !== "failed" && row.result.status !== "error") return void 0;
    const cardId = row.result.firstFailure?.cardId;
    return { lineId: row.lineId, ...cardId !== void 0 ? { cardId } : {} };
  }
  function runVerdictOf(rows, state) {
    const total = rows.length;
    const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
    const results = rows.flatMap((row) => row.kind === "result" ? [row.result] : []);
    const failing = results.filter((r) => r.status === "failed" || r.status === "error").length;
    const passing = results.filter((r) => r.status === "passed").length;
    const unreached = results.filter((r) => r.status === "unreached").length;
    const skipped = results.filter((r) => r.status === "skipped").length;
    const unrun = rows.length - results.length;
    const detail = [];
    if (failing > 0 && passing > 0) detail.push(`${passing} pass`);
    if (unreached > 0) detail.push(`${unreached} unreached`);
    if (skipped > 0) detail.push(`${skipped} skipped`);
    if (unrun > 0 && results.length > 0) detail.push(`${unrun} not run`);
    const rules = state.rules;
    if (rules !== void 0 && rules.failed > 0) detail.push(`${plural(rules.failed, "rule")} fail${rules.failed === 1 ? "s" : ""}`);
    if (rules !== void 0 && rules.errors > 0) detail.push(plural(rules.errors, "rule error"));
    if (results.some((r) => r.stale === true)) detail.push("edited since this run \u2014 unverified");
    if (state.seed !== void 0 && results.length > 0) detail.push(`seed ${state.seed}`);
    const detailText = detail.join(" \xB7 ");
    if (state.inFlight) return { text: "running\u2026", tone: "none", detail: "" };
    if (total === 0) return { text: "no tests yet", tone: "none", detail: "" };
    if (results.length === 0) return { text: "not run yet", tone: "none", detail: "" };
    if (failing > 0) {
      return { text: `\u2717 ${failing} of ${plural(total, "line")} fail${failing === 1 ? "s" : ""}`, tone: "fail", detail: detailText };
    }
    if (passing === total) {
      return { text: total === 1 ? "\u2713 The 1 line passes" : `\u2713 All ${total} lines pass`, tone: "pass", detail: detailText };
    }
    return { text: `${passing} of ${plural(total, "line")} pass${passing === 1 ? "es" : ""}`, tone: "none", detail: detailText };
  }
  function runHeadlineOf(state, lines) {
    const rows = runRowsOf(state, lines);
    const seed2 = state.lensSummary?.seed ?? state.claimsSummary?.seed;
    const verdict = runVerdictOf(rows, {
      inFlight: state.inFlight,
      ...state.tally?.rules !== void 0 ? { rules: state.tally.rules } : {},
      ...seed2 !== void 0 ? { seed: seed2 } : {}
    });
    return { rows, verdict };
  }
  function firstFailureOutput(result) {
    const index = result.firstFailure?.command;
    if (index === void 0) return void 0;
    const output = result.commands[index]?.output;
    if (output === void 0) return void 0;
    const text3 = output.split("\n").map((line) => line.trim()).filter((line) => line.length > 0).join(" ");
    return text3.length > 0 ? text3 : void 0;
  }
  var init_run = __esm({
    "tools/ide/web/testing-surface/src/run.ts"() {
      "use strict";
      init_run_events();
      init_claims();
      init_derived();
      init_lens();
    }
  });

  // tools/ide/web/testing-surface/src/run-snapshot.ts
  function logResultOf(result) {
    const failure = result.firstFailure;
    const command = failure?.command !== void 0 ? result.commands[failure.command] : void 0;
    return {
      ...result,
      commands: command !== void 0 ? [command] : [],
      ...failure !== void 0 ? { firstFailure: { ...failure, ...command !== void 0 ? { command: 0 } : {} } } : {}
    };
  }
  function runLogStripOf(run, verdict) {
    const made = run.inFlight || run.results.size > 0;
    return { verdict: made ? verdict.text : "", tone: made ? verdict.tone : "none", inFlight: run.inFlight };
  }
  function runLogSnapshotOf(run, lines, hasOpening, failures) {
    const { verdict } = runHeadlineOf(run, lines);
    return {
      version: 1,
      hasOpening,
      lines: lines.map((line) => ({ ...line })),
      run: {
        inFlight: run.inFlight,
        results: [...run.results].map(([lineId, result]) => [lineId, logResultOf(result)]),
        ...run.tally !== void 0 ? { tally: run.tally } : {},
        ...run.note !== void 0 ? { note: run.note } : {},
        derived: run.derived,
        ...run.derivedSummary !== void 0 ? { derivedSummary: run.derivedSummary } : {},
        claims: run.claims,
        ...run.claimsSummary !== void 0 ? { claimsSummary: run.claimsSummary } : {},
        lensFindings: run.lensFindings,
        ...run.lensSummary !== void 0 ? { lensSummary: run.lensSummary } : {},
        ...run.lensAbsence !== void 0 ? { lensAbsence: run.lensAbsence } : {},
        ...run.derivedStale === true ? { derivedStale: true } : {}
      },
      failures: { ...failures },
      verdict,
      strip: runLogStripOf(run, verdict)
    };
  }
  function emptyRunLogSnapshot() {
    return runLogSnapshotOf(createRunState(), [], false, { count: "no failures", canStep: false, only: false, query: "" });
  }
  function runStateOfSnapshot(snapshot) {
    const run = snapshot.run;
    return {
      ...createRunState(),
      inFlight: run.inFlight,
      results: new Map(run.results),
      ...run.tally !== void 0 ? { tally: run.tally } : {},
      ...run.note !== void 0 ? { note: run.note } : {},
      derived: run.derived,
      ...run.derivedSummary !== void 0 ? { derivedSummary: run.derivedSummary } : {},
      claims: run.claims,
      ...run.claimsSummary !== void 0 ? { claimsSummary: run.claimsSummary } : {},
      lensFindings: run.lensFindings,
      ...run.lensSummary !== void 0 ? { lensSummary: run.lensSummary } : {},
      ...run.lensAbsence !== void 0 ? { lensAbsence: run.lensAbsence } : {},
      ...run.derivedStale === true ? { derivedStale: true } : {}
    };
  }
  function readRunLogSnapshot(text3) {
    let value;
    try {
      value = JSON.parse(text3);
    } catch {
      return void 0;
    }
    if (typeof value !== "object" || value === null) return void 0;
    const snapshot = value;
    if (snapshot.version !== 1) return void 0;
    if (typeof snapshot.hasOpening !== "boolean" || !Array.isArray(snapshot.lines)) return void 0;
    const run = snapshot.run;
    if (typeof run !== "object" || run === null) return void 0;
    if (typeof run.inFlight !== "boolean" || !Array.isArray(run.results)) return void 0;
    if (!Array.isArray(run.derived) || !Array.isArray(run.claims) || !Array.isArray(run.lensFindings)) return void 0;
    if (typeof snapshot.failures !== "object" || snapshot.failures === null) return void 0;
    if (typeof snapshot.verdict?.text !== "string" || typeof snapshot.strip?.verdict !== "string") return void 0;
    return snapshot;
  }
  function readRunLogGesture(text3) {
    let value;
    try {
      value = JSON.parse(text3);
    } catch {
      return void 0;
    }
    if (typeof value !== "object" || value === null) return void 0;
    const gesture = value;
    if (typeof gesture.visit === "object" && gesture.visit !== null) {
      const visit = gesture.visit;
      if (typeof visit.lineId !== "string") return void 0;
      return { visit: { lineId: visit.lineId, ...typeof visit.cardId === "string" ? { cardId: visit.cardId } : {} } };
    }
    if (gesture.step === 1 || gesture.step === -1) return { step: gesture.step };
    if (typeof gesture.failuresOnly === "boolean") return { failuresOnly: gesture.failuresOnly };
    if (typeof gesture.failureFilter === "string") return { failureFilter: gesture.failureFilter };
    return void 0;
  }
  var RUN_LOG_POST, RUN_LOG_GESTURE_POST, RunSnapshotOutbox;
  var init_run_snapshot = __esm({
    "tools/ide/web/testing-surface/src/run-snapshot.ts"() {
      "use strict";
      init_run();
      RUN_LOG_POST = "runLog";
      RUN_LOG_GESTURE_POST = "logGesture";
      RunSnapshotOutbox = class {
        /**
         * @param snapshot reads the run as it stands when the send happens, not when it was asked for
         * @param send posts one snapshot, as JSON text
         * @param defer runs work at the end of the current task; the page's is `queueMicrotask`
         */
        constructor(snapshot, send, defer) {
          this.snapshot = snapshot;
          this.send = send;
          this.defer = defer;
        }
        /** The snapshot last sent, as text. */
        sent;
        /** A send is already queued for the end of this task. */
        queued = false;
        /** Asks for the run to be posted. Any number of asks in one task make one send, and an unchanged run makes none. */
        request() {
          if (this.queued) return;
          this.queued = true;
          this.defer(() => {
            this.queued = false;
            const text3 = JSON.stringify(this.snapshot());
            if (text3 === this.sent) return;
            this.sent = text3;
            this.send(text3);
          });
        }
      };
    }
  });

  // tools/ide/web/testing-surface/src/run-log.ts
  var NO_FAILING_LINE, NO_FAILING_LINE_SO_FAR, RunLogView;
  var init_run_log = __esm({
    "tools/ide/web/testing-surface/src/run-log.ts"() {
      "use strict";
      init_derived();
      init_claims();
      init_lens();
      init_log_tabs();
      init_run();
      init_run_snapshot();
      NO_FAILING_LINE = "No line fails. The Lines tab in Tests lists every line with its mark.";
      NO_FAILING_LINE_SO_FAR = "No line has failed so far.";
      RunLogView = class {
        constructor(delegate) {
          this.delegate = delegate;
        }
        /** Groups the author opened — `subject:<s>`, `shape:<s>` (closed by
         *  default) — view ephemera, never persisted. */
        openGroups = /* @__PURE__ */ new Set();
        /** Coverage rows the author closed — `branches`, `endings`, `rooms`
         *  (open by default while they have gaps) — view ephemera. */
        closedCoverage = /* @__PURE__ */ new Set();
        /** The tab the author last picked, overriding the default (the first tab
         *  that holds a failure, else the first tab). View ephemera, never persisted. */
        tabChoice;
        /** The tab the failure walk is asking for while it stands on a derived
         *  rule's failure; it wins over the author's pick until the walk moves on
         *  or the author picks a tab. View ephemera. */
        walkTab;
        /** Whether the lens section's fold (the findings not to write, and what the
         *  lens did not check) is open. View ephemera. */
        lensFoldOpen = false;
        /** The run being shown, as the Testing page last posted it. */
        snapshot = emptyRunLogSnapshot();
        /** The run-column state rebuilt from `snapshot`: what the drawing code reads. */
        run = runStateOfSnapshot(this.snapshot);
        /**
         * Takes the page over once: the failure header over the results. Idempotent.
         */
        ensureLayout() {
          if (document.getElementById("ts-log-root")) return;
          document.body.classList.add("ts-active", "ts-log");
          const root = document.createElement("div");
          root.id = "ts-log-root";
          root.innerHTML = `
      <div class="ts-fail-nav" id="ts-fail-nav">
        <button type="button" class="ts-fail-step" id="ts-fail-prev" title="Previous failure" disabled>\u2039</button>
        <button type="button" class="ts-fail-step" id="ts-fail-next" title="Next failure" disabled>\u203A</button>
        <span class="ts-fail-count" id="ts-fail-count">no failures</span>
        <label class="ts-fail-only-label"><input type="checkbox" id="ts-fail-only"> failures only</label>
        <input type="search" class="ts-fail-filter" id="ts-fail-filter" placeholder="filter failures" aria-label="filter failures" hidden>
      </div>
      <div id="ts-run-results"><span class="ts-pending-note">not run yet</span></div>`;
          document.body.appendChild(root);
          document.getElementById("ts-fail-prev").addEventListener("click", () => this.delegate.onStepFailure(-1));
          document.getElementById("ts-fail-next").addEventListener("click", () => this.delegate.onStepFailure(1));
          document.getElementById("ts-fail-only").addEventListener("change", (event) => this.delegate.onFailuresOnly(event.target.checked));
          document.getElementById("ts-fail-filter").addEventListener("input", (event) => this.delegate.onFailureFilter(event.target.value));
        }
        /**
         * Shows one run: the snapshot replaces whatever was shown, so a second run
         * replaces the first (ADR-411 D10). The tab the author picked is kept. When
         * the failure walk has just landed on a derived-rules failure, the Derived
         * rules tab comes forward and that row is brought into view; when the walk
         * moves on, the author's tab is back (`walkTabAfter`).
         *
         * @param snapshot the run as the Testing page posted it
         */
        show(snapshot) {
          this.snapshot = snapshot;
          this.run = runStateOfSnapshot(snapshot);
          const stop = snapshot.failures.derivedStop;
          const moved = stop !== this.shownDerivedStop;
          this.walkTab = walkTabAfter(this.shownDerivedStop, stop, this.walkTab);
          this.shownDerivedStop = stop;
          this.renderRunColumn();
          if (moved && stop !== void 0) {
            document.querySelector(`.ts-derived-row[data-ts-derived-index="${stop}"]`)?.scrollIntoView({ block: "nearest" });
          }
        }
        /**
         * The run (finding C-4; the August design's §7): it answers "do my
         * tests pass?" first. The verdict's words are the report group's strip's
         * to say; here one row of cells says each category's state (`log-tabs.ts`):
         * Lines always, then claims, story rules, coverage and writing, each when
         * it has something to show (AC-12 round 1, C-5). The log lists no line
         * that passed: the Tests tab's Lines tab marks every line with its verdict.
         * A line that failed, errored or could not be reached is a row in the
         * Lines tab here: its mark, its name and turn count, its first failure,
         * what the story printed there, the cause when the wire named one, and
         * `+n more`. The tab that shows is the one the author picked, else the
         * first that holds a failure, else Lines.
         */
        renderRunColumn() {
          const results = document.getElementById("ts-run-results");
          if (!results) return;
          const run = this.run;
          const snapshot = this.snapshot;
          this.renderFailureNav();
          results.innerHTML = "";
          if (!snapshot.hasOpening && run.results.size === 0 && run.derived.length === 0 && run.derivedSummary === void 0 && run.claims.length === 0 && run.claimsSummary === void 0) {
            results.innerHTML = '<span class="ts-pending-note">no tests yet</span>';
            return;
          }
          if (run.note) {
            const note = document.createElement("div");
            note.className = "ts-run-note";
            note.textContent = run.note;
            results.appendChild(note);
          }
          const entries = runRowsOf(run, snapshot.lines);
          const verdict = snapshot.verdict;
          const nothingYet = entries.every((entry) => entry.kind !== "result") && run.derived.length === 0 && run.derivedSummary === void 0 && run.claims.length === 0 && run.claimsSummary === void 0 && run.tally === void 0;
          if (nothingYet) {
            const pending = document.createElement("span");
            pending.className = "ts-pending-note";
            pending.textContent = verdict.text;
            results.appendChild(pending);
            return;
          }
          const tabs = logTabsOf(run, entries);
          const selected = selectedLogTab(tabs, this.walkTab ?? this.tabChoice);
          results.appendChild(this.tabStrip(tabs, selected));
          const verdictEl = document.createElement("div");
          verdictEl.className = "ts-run-verdict";
          verdictEl.dataset.tsVerdict = verdict.tone;
          verdictEl.dataset.tsRunDone = String(run.tally !== void 0);
          if (verdict.detail.length > 0) {
            const detail = document.createElement("div");
            detail.className = "ts-verdict-detail";
            detail.textContent = verdict.detail;
            verdictEl.appendChild(detail);
          }
          results.appendChild(verdictEl);
          const bodies = {
            // Only the lines that need explaining are rows here; with none, one
            // sentence says where every line is listed.
            lines: (host) => {
              const failing = failureRowsOf(entries);
              for (const entry of failing) host.appendChild(this.lineRow(entry));
              if (failing.length === 0) {
                const none = document.createElement("div");
                none.className = "ts-lines-none";
                none.textContent = run.tally === void 0 ? NO_FAILING_LINE_SO_FAR : NO_FAILING_LINE;
                host.appendChild(none);
              }
            },
            claims: (host) => this.renderClaimsRows(host, run.claims),
            // The derived tier's rule-path ratio lives in its own tab, not in
            // Coverage, so the number appears once (finding C-6).
            derived: (host) => this.renderDerivedRows(host, run.derived, run.derivedSummary, run.derivedStale === true),
            coverage: (host) => {
              if (run.derivedSummary !== void 0) this.renderCoverageStrip(host, run.derivedSummary, run.derivedStale === true);
            },
            lens: (host) => {
              const lens = lensStatusOf(run);
              if (lens.kind === "refused" || lens.kind === "reported" || lens.kind === "absent") {
                this.renderLensSection(host, lens, run.lensFindings);
              }
            }
          };
          for (const tab of tabs) {
            const pane = document.createElement("div");
            pane.className = "ts-log-pane";
            pane.id = `ts-log-pane-${tab.id}`;
            pane.dataset.tsSection = tab.id;
            pane.setAttribute("role", "tabpanel");
            pane.setAttribute("aria-labelledby", `ts-log-tab-${tab.id}`);
            pane.hidden = tab.id !== selected;
            bodies[tab.id](pane);
            results.appendChild(pane);
          }
        }
        /**
         * The log's tab strip: one cell per tab, in one row of equal widths, the
         * selected one marked. A cell is the tab's title and, under it, its state,
         * so every category's state shows without a click; the fuller counts are
         * the cell's tooltip. Picking a tab is the author's choice and holds for
         * the session, as an opened section's did.
         */
        tabStrip(tabs, selected) {
          const strip = document.createElement("div");
          strip.className = "ts-log-tabs";
          strip.id = "ts-log-tabs";
          strip.setAttribute("role", "tablist");
          for (const tab of tabs) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `ts-tab ts-log-tab${tab.id === selected ? " ts-tab-selected" : ""}`;
            button.id = `ts-log-tab-${tab.id}`;
            button.dataset.tsLogTab = tab.id;
            button.setAttribute("role", "tab");
            button.setAttribute("aria-selected", String(tab.id === selected));
            button.setAttribute("aria-controls", `ts-log-pane-${tab.id}`);
            const title = document.createElement("span");
            title.className = "ts-log-tab-title";
            title.textContent = tab.title;
            const state = document.createElement("span");
            state.className = `ts-log-tab-state ${tab.state.className}`;
            state.textContent = tab.state.text;
            button.append(title, state);
            if (tab.counts.length > 0) button.title = tab.counts.map((count) => count.text).join(" \xB7 ");
            button.addEventListener("click", () => {
              this.tabChoice = tab.id;
              this.walkTab = void 0;
              this.renderRunColumn();
            });
            strip.appendChild(button);
          }
          return strip;
        }
        /**
         * One line's row: its mark, its name and its own turn count; a failing
         * line adds its first failure, the story's output there (`got:`), the
         * cause when the wire named one, and `+n more`. A failing row visits its
         * failing card (ADR-357 D8, D9); every other row visits the line's top.
         */
        lineRow(entry) {
          const line = document.createElement("div");
          const turns2 = this.snapshot.lines.find((each) => each.id === entry.lineId)?.turns ?? 0;
          const mark = document.createElement("span");
          mark.className = "ts-line-mark";
          const name = document.createElement("span");
          name.className = "ts-name";
          name.textContent = entry.label;
          const count = document.createElement("span");
          count.className = "ts-line-turns";
          count.textContent = turns2 > 0 ? String(turns2) : "";
          const head = document.createElement("div");
          head.className = "ts-head";
          head.append(mark, name, count);
          line.appendChild(head);
          line.dataset.tsLine = entry.lineId;
          const why = (text3, className = "ts-why") => {
            const el = document.createElement("div");
            el.className = className;
            el.textContent = text3;
            line.appendChild(el);
          };
          let status;
          if (entry.kind === "unrun") {
            status = "unrun";
            mark.textContent = "\u2013";
            why(entry.why);
          } else {
            const result = entry.result;
            status = result.status;
            if (result.stale) {
              line.classList.add("ts-stale");
              why("edited since this run \u2014 unverified");
            }
            switch (result.status) {
              case "passed":
                mark.textContent = "\u2713";
                break;
              case "skipped":
                mark.textContent = "\u2013";
                why("no commands \u2014 ran as a skip");
                break;
              case "unreached":
                mark.textContent = "\u2013";
                why(result.firstFailure !== void 0 ? firstFailureText(result.firstFailure) : "blocked by an ancestor");
                break;
              default: {
                mark.textContent = "\u2717";
                const more = result.moreFailures > 0 ? ` +${result.moreFailures} more` : "";
                why(`${result.firstFailure !== void 0 ? firstFailureText(result.firstFailure) : "failed"}${more}`, "ts-why ts-fail");
                const got = firstFailureOutput(result);
                if (got !== void 0) why(`got: ${got}`, "ts-why ts-got");
                const index = result.firstFailure?.command;
                const cause = index !== void 0 ? result.commands[index]?.cause : void 0;
                if (cause !== void 0) {
                  why(cause.says, "ts-run-cause");
                  why(cause.fix, "ts-run-cause");
                }
              }
            }
          }
          line.className = `ts-run-row ts-line-row ts-line-${status}${line.classList.contains("ts-stale") ? " ts-stale" : ""}`;
          const visit = runRowVisitTarget(entry) ?? (entry.kind === "result" ? { lineId: entry.lineId } : void 0);
          if (visit !== void 0) {
            line.classList.add("ts-run-row-visit");
            line.setAttribute("role", "button");
            line.tabIndex = 0;
            line.title = status === "failed" || status === "error" ? "Visit the failing card" : "Visit this line";
            const go = () => this.delegate.onVisitFailure(visit);
            line.addEventListener("click", go);
            line.addEventListener("keydown", (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                go();
              }
            });
          }
          return line;
        }
        /** A section header inside a tab: a title, right-aligned counts. */
        sectionHeader(title, counts, dashed = false) {
          const head = document.createElement("div");
          head.className = `ts-run-section${dashed ? " ts-dashed" : ""}`;
          const left = document.createElement("span");
          left.textContent = title;
          const right = document.createElement("span");
          for (const [text3, className] of counts) {
            const count = document.createElement("span");
            count.className = className;
            count.textContent = text3;
            if (right.childElementCount > 0) right.append(" ");
            right.appendChild(count);
          }
          head.append(left, right);
          return head;
        }
        /** A span as a link into the editor (GH #524 Phase 2) — the host opens
         *  the file at the line. Null for no span. */
        sourceLink(file, line, label) {
          const link = document.createElement("a");
          link.className = "ts-src";
          link.href = "#";
          link.textContent = label;
          link.title = "open in the editor";
          link.addEventListener("click", (event) => {
            event.preventDefault();
            this.delegate.onOpenSource(file, line);
          });
          return link;
        }
        /** A source request as a link: the line, or the phrase's range on it (ADR-408 D9). */
        requestLink(request, label) {
          const link = document.createElement("a");
          link.className = "ts-src";
          link.href = "#";
          link.textContent = label;
          link.title = request.range ? "select the phrase in the editor" : "open in the editor";
          link.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            this.delegate.onOpenSource(request.file, request.line, request.range);
          });
          return link;
        }
        /**
         * The examinable lens's section (ADR-408 D1, D2, D8, D10): the soundness
         * lines, or the refusal or absence sentence; then a strip per class, No
         * text first, each listing its findings as cards and counting its
         * not-a-thing ones. A card's activation selects the phrase where devkit
         * located it; each source is its own link; a No-text card offers to
         * open the target's declaration to write its description.
         */
        renderLensSection(results, status, rows) {
          const note = (host, text3, className = "ts-lens-note") => {
            const el = document.createElement("div");
            el.className = className;
            el.textContent = text3;
            host.appendChild(el);
          };
          note(results, LENS_NEVER_GATES, "ts-lens-never");
          if (status.kind === "refused") {
            note(results, status.message);
            return;
          }
          if (status.kind === "absent") {
            note(results, lensAbsenceText(status.absence));
            return;
          }
          const write = lensWriteRowsOf(rows);
          if (write.length === 0) note(results, LENS_NOTHING_TO_WRITE, "ts-lens-empty");
          for (const row of write) results.appendChild(this.lensCard(row, rows.indexOf(row)));
          const fold2 = document.createElement("div");
          fold2.className = "ts-lens-fold";
          fold2.dataset.tsOpen = String(this.lensFoldOpen);
          const toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "ts-lens-fold-head";
          toggle.setAttribute("aria-expanded", String(this.lensFoldOpen));
          toggle.textContent = `${this.lensFoldOpen ? "\u25BE" : "\u25B8"} ${lensFoldText(rows)}`;
          toggle.addEventListener("click", () => {
            this.lensFoldOpen = !this.lensFoldOpen;
            this.renderRunColumn();
          });
          fold2.appendChild(toggle);
          if (this.lensFoldOpen) {
            const body = document.createElement("div");
            body.className = "ts-lens-fold-body";
            for (const line of lensSoundnessLines(status.summary)) note(body, line, "ts-lens-soundness");
            for (const strip of lensFoldStripsOf(rows)) {
              const stripEl = document.createElement("div");
              stripEl.className = "ts-lens-strip";
              stripEl.dataset.tsLensKind = strip.kind;
              const title = document.createElement("div");
              title.className = "ts-lens-strip-title";
              title.textContent = `${strip.title} \xB7 ${strip.listed.length + strip.notAThing}`;
              stripEl.appendChild(title);
              for (const row of strip.listed) stripEl.appendChild(this.lensCard(row, rows.indexOf(row)));
              if (strip.notAThing > 0) {
                const hidden = document.createElement("div");
                hidden.className = "ts-lens-note";
                hidden.textContent = `${strip.notAThing} more not a thing an author could implement; not listed`;
                stripEl.appendChild(hidden);
              }
              body.appendChild(stripEl);
            }
            fold2.appendChild(body);
          }
          results.appendChild(fold2);
        }
        /** One lens finding's card. */
        lensCard(row, index) {
          const text3 = lensCardLines(row);
          const card = document.createElement("div");
          card.className = "ts-lens-card";
          card.dataset.tsLensIndex = String(index);
          const head = document.createElement("div");
          head.className = "ts-head";
          const name = document.createElement("span");
          name.className = "ts-name";
          name.textContent = text3.phrase;
          const badge = document.createElement("span");
          badge.className = "ts-badge";
          badge.textContent = text3.badge;
          head.append(name, badge);
          card.appendChild(head);
          if (text3.fix !== void 0) {
            const fixLine = document.createElement("div");
            fixLine.className = "ts-lens-fix";
            fixLine.textContent = text3.fix;
            card.appendChild(fixLine);
          }
          const rooms = document.createElement("div");
          rooms.className = "ts-why";
          rooms.textContent = text3.rooms;
          card.appendChild(rooms);
          const request = lensCardRequest(row);
          if (request !== null) {
            card.classList.add("ts-run-row-visit");
            card.setAttribute("role", "button");
            card.tabIndex = 0;
            card.title = request.range ? "Select the phrase in the editor" : "Open the passage in the editor";
            const go = () => this.delegate.onOpenSource(request.file, request.line, request.range);
            card.addEventListener("click", go);
            card.addEventListener("keydown", (event) => {
              if (event.target !== card) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                go();
              }
            });
          }
          const sites = document.createElement("div");
          sites.className = "ts-site";
          for (const source of row.sources) {
            const sourceRequest = lensSourceRequest(source);
            const label = lensSourceLabel(source);
            if (sites.childElementCount > 0) sites.append(" \xB7 ");
            if (sourceRequest === null) {
              const plain = document.createElement("span");
              plain.textContent = label;
              sites.appendChild(plain);
            } else {
              sites.appendChild(this.requestLink(sourceRequest, label));
            }
          }
          card.appendChild(sites);
          const describe = lensDescriptionRequest(row);
          if (describe !== null) {
            const offer = document.createElement("div");
            offer.className = "ts-lens-offer";
            offer.appendChild(this.offerButton(
              "Write the description",
              "Open the thing's declaration to write its description",
              () => this.delegate.onOpenSource(describe.file, describe.line, describe.range)
            ));
            card.appendChild(offer);
          }
          const fix = lensFixOffer(row);
          if (fix !== null) {
            const offer = document.createElement("div");
            offer.className = "ts-lens-offer";
            offer.appendChild(this.offerButton(fix.label, "Apply this edit to the story source", () => this.delegate.onApplyFix(fix.fix)));
            card.appendChild(offer);
          }
          return card;
        }
        /** A lens card's action button: it acts without activating the card. */
        offerButton(label, title, act) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "ts-lens-action";
          button.textContent = label;
          button.title = title;
          button.addEventListener("click", (event) => {
            event.stopPropagation();
            act();
          });
          button.addEventListener("keydown", (event) => event.stopPropagation());
          return button;
        }
        spanLink(span2) {
          const label = siteLabel(span2);
          if (!span2 || label === void 0) return null;
          return this.sourceLink(span2.file ?? null, span2.line, label);
        }
        /**
         * The coverage section's body (ADR-356 D5): two ratios, each a bar and
         * `n / m`, each opening its gap list — the unreached endings by span, the
         * unentered rooms by id. Open by default while a row has gaps; a full row
         * has nothing to open. The rule-path ratio is the derived section's
         * (finding C-6: one place for the number).
         */
        renderCoverageStrip(results, summary, stale = false) {
          const strip = document.createElement("div");
          strip.className = "ts-cov";
          if (stale) {
            const note = document.createElement("div");
            note.className = "ts-cov-stale";
            note.textContent = "story rebuilt since this run \u2014 unverified";
            strip.appendChild(note);
          }
          const ratioRow = (key, name, numerator, denominator, failed2, hasDetail) => {
            const open = hasDetail && !this.closedCoverage.has(key);
            const rowEl = document.createElement("button");
            rowEl.type = "button";
            rowEl.className = "ts-cov-row";
            rowEl.dataset.tsCoverage = key;
            const caret = document.createElement("span");
            caret.className = "ts-caret";
            caret.textContent = hasDetail ? open ? "\u25BE" : "\u25B8" : "";
            const label = document.createElement("span");
            label.className = "ts-cov-name";
            label.textContent = name;
            const bar = document.createElement("span");
            bar.className = "ts-cov-bar";
            const passWidth = denominator > 0 ? (numerator - failed2) / denominator * 100 : 0;
            const failWidth = denominator > 0 ? failed2 / denominator * 100 : 0;
            const pass = document.createElement("span");
            pass.className = "ts-cov-pass";
            pass.style.width = `${Math.max(0, passWidth)}%`;
            const fail = document.createElement("span");
            fail.className = "ts-cov-fail";
            fail.style.width = `${Math.max(0, failWidth)}%`;
            bar.append(pass, fail);
            const ratio = document.createElement("span");
            ratio.className = "ts-cov-ratio";
            ratio.textContent = `${numerator} / ${denominator}`;
            rowEl.append(caret, label, bar, ratio);
            if (hasDetail) {
              rowEl.addEventListener("click", () => {
                if (this.closedCoverage.has(key)) this.closedCoverage.delete(key);
                else this.closedCoverage.add(key);
                this.renderRunColumn();
              });
            }
            strip.appendChild(rowEl);
            return open;
          };
          const detailBlock = () => {
            const block = document.createElement("div");
            block.className = "ts-cov-detail";
            strip.appendChild(block);
            return block;
          };
          const countSpan = (text3, className) => {
            const span2 = document.createElement("span");
            span2.className = className;
            span2.textContent = text3;
            return span2;
          };
          const e = summary.endings;
          const endingsHaveDetail = e.unreached.length > 0 || e.unnamed.length > 0;
          const endingsOpen = ratioRow("endings", "Endings", e.reached, e.declared, 0, endingsHaveDetail);
          if (endingsOpen) {
            const block = detailBlock();
            for (const ending of e.unreached) {
              const line = document.createElement("div");
              line.append(countSpan("\u25CC", "ts-count-skip"), ` ${ending.id ?? ""} `, countSpan(`(${ending.statement})`, "ts-count-skip"));
              const site = endingSiteLabel(ending);
              if (site !== void 0 && ending.line !== null) {
                line.append(" \xB7 ", this.sourceLink(ending.file, ending.line, site));
              }
              block.appendChild(line);
            }
            if (e.unreached.length > 0) {
              const hint = document.createElement("div");
              hint.className = "ts-hint";
              hint.textContent = "no line reaches it \u2014 play one and its last card becomes the END STATE card";
              block.appendChild(hint);
            }
            for (const ending of e.unnamed) {
              const line = document.createElement("div");
              line.append(countSpan("\u25CC", "ts-count-skip"), ` ${ending.statement} without an id`);
              const site = endingSiteLabel(ending);
              if (site !== void 0 && ending.line !== null) {
                line.append(" \xB7 ", this.sourceLink(ending.file, ending.line, site));
              }
              block.appendChild(line);
            }
            if (e.unnamed.length > 0) {
              const hint = document.createElement("div");
              hint.className = "ts-hint";
              hint.textContent = "no END STATE card can name it \u2014 give it an id";
              block.appendChild(hint);
            }
          } else if (!endingsHaveDetail && e.declared > 0) {
            const block = detailBlock();
            block.textContent = "every declared ending reached";
          }
          const r = summary.rooms;
          const roomsOpen = ratioRow("rooms", "Rooms", r.entered, r.declared, 0, r.unentered.length > 0);
          if (roomsOpen) {
            const block = detailBlock();
            for (const room of r.unentered) {
              const line = document.createElement("div");
              line.append(countSpan("\u25CC", "ts-count-skip"), ` ${room}`);
              block.appendChild(line);
            }
          } else if (r.unentered.length === 0 && r.declared > 0) {
            const block = detailBlock();
            block.textContent = "every declared room entered";
          }
          results.appendChild(strip);
        }
        /**
         * The derived rules section (ADR-356): failures and errors first and
         * open — the label, what was arranged and typed, the failing claim, the
         * span — then passes grouped by subject and SKIPPED grouped by shape,
         * each group closed until opened. A SKIPPED row shows its shape and is
         * never styled as a failure (D5a).
         */
        /** The failure header: count, step buttons, the switch and its field (ADR-357 D6). */
        renderFailureNav() {
          const nav = this.snapshot.failures;
          const row = document.getElementById("ts-fail-nav");
          if (row) row.hidden = !nav.canStep && !nav.only;
          const count = document.getElementById("ts-fail-count");
          if (count) count.textContent = nav.count;
          for (const id of ["ts-fail-prev", "ts-fail-next"]) {
            const step = document.getElementById(id);
            if (step) step.disabled = !nav.canStep;
          }
          const only = document.getElementById("ts-fail-only");
          if (only && only.checked !== nav.only) only.checked = nav.only;
          const filter = document.getElementById("ts-fail-filter");
          if (filter) {
            filter.hidden = !nav.only;
            if (filter.value !== nav.query) filter.value = nav.query;
          }
        }
        /** The derived row the failure walk stood on at the last snapshot (`failures.derivedStop`),
         *  so a snapshot that leaves the walk where it was neither changes tab nor scrolls again. */
        shownDerivedStop;
        /**
         * The claims section's body (ADR-365 D6, ADR-367 D6; GH #555): the ratio
         * is the section header's summary; here, one row per declared claim in arrival order — its verdict,
         * its name, and the sentence `sharpee test` prints for it — and under a
         * claim with locks, one line per lock that visits the card it was taken
         * on. A lock that did not hold is already a failed card in the tree
         * section; its line here is the way to that card. Verdicts never gate
         * (D9), so nothing here touches the tally.
         */
        renderClaimsRows(results, rows) {
          for (const [index, claim] of rows.entries()) {
            const rowEl = document.createElement("div");
            rowEl.className = "ts-claim-row";
            rowEl.dataset.tsClaim = claim.verdict;
            rowEl.dataset.tsClaimIndex = String(index);
            const head = document.createElement("div");
            head.className = "ts-head";
            const name = document.createElement("span");
            name.className = "ts-name";
            name.textContent = claimNameText(claim);
            const badge = document.createElement("span");
            badge.className = `ts-badge ${claim.verdict === "held" ? "ts-pass" : "ts-open"}`;
            badge.textContent = claimBadgeText(claim);
            head.append(name, badge);
            rowEl.appendChild(head);
            const why = document.createElement("div");
            why.className = "ts-why";
            why.textContent = claimWhyText(claim);
            rowEl.appendChild(why);
            for (const lock of claim.locks ?? []) {
              const lockEl = document.createElement("div");
              lockEl.className = `ts-claim-lock ts-run-row-visit${lock.outcome === "held" ? "" : " ts-broken"}`;
              lockEl.setAttribute("role", "button");
              lockEl.tabIndex = 0;
              lockEl.title = "Visit the locked card";
              lockEl.textContent = claimLockText(claim, lock);
              const go = () => this.delegate.onVisitFailure(claimLockVisit(lock));
              lockEl.addEventListener("click", go);
              lockEl.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  go();
                }
              });
              rowEl.appendChild(lockEl);
            }
            results.appendChild(rowEl);
          }
        }
        renderDerivedRows(results, rows, summary, stale = false) {
          const groups = groupDerivedRows(rows);
          if (stale) {
            const note = document.createElement("div");
            note.className = "ts-cov-stale";
            note.textContent = "story rebuilt since this run \u2014 unverified";
            results.appendChild(note);
          }
          if (summary !== void 0 && summary.branches.declared > 0) {
            const b = summary.branches;
            const ratio = document.createElement("div");
            ratio.className = "ts-derived-ratio";
            const verdict = b.failed > 0 ? `${b.passed} pass, ${b.failed} fail` : b.exercised > 0 ? "all pass" : "none exercised";
            ratio.textContent = `${b.exercised} of ${b.declared} rule paths exercised${b.exercised > 0 || b.failed > 0 ? `, ${verdict}` : ""}`;
            results.appendChild(ratio);
          }
          for (const failure of groups.failures) {
            const rowEl = document.createElement("div");
            rowEl.className = "ts-derived-row";
            rowEl.dataset.tsDerived = failure.status;
            rowEl.dataset.tsDerivedIndex = String(rows.indexOf(failure));
            if (rows.indexOf(failure) === this.snapshot.failures.derivedStop) rowEl.classList.add("ts-derived-stop");
            rowEl.tabIndex = -1;
            rowEl.addEventListener("keydown", (event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              rowEl.querySelector(".ts-site .ts-src")?.click();
            });
            const head = document.createElement("div");
            head.className = "ts-head";
            const name = document.createElement("span");
            name.className = "ts-name";
            name.textContent = failure.label;
            const badge = document.createElement("span");
            badge.className = `ts-badge ${failure.status === "error" ? "ts-error" : "ts-fail"}`;
            badge.textContent = failure.status === "error" ? "ERROR" : "FAIL";
            head.append(name, badge);
            rowEl.appendChild(head);
            const arranged = failure.arranged ?? [];
            if (arranged.length > 0 || failure.command !== void 0) {
              const arrange = document.createElement("div");
              arrange.className = "ts-arrange";
              const parts = [];
              if (arranged.length > 0) parts.push(`arrange ${arranged.join(" \xB7 ")}`);
              if (failure.command !== void 0) parts.push(`> ${failure.command}`);
              arrange.textContent = parts.join(" \xB7 ");
              rowEl.appendChild(arrange);
            }
            const why = failure.status === "error" ? `error${failure.detail !== void 0 ? `: ${failure.detail}` : ""}` : failure.failure ?? failure.detail ?? "failed";
            const failureEl = document.createElement("div");
            failureEl.className = "ts-failure";
            failureEl.textContent = `\u2717 ${why}`;
            rowEl.appendChild(failureEl);
            const link = this.spanLink(failure.span);
            if (link) {
              const site = document.createElement("div");
              site.className = "ts-site";
              site.appendChild(link);
              rowEl.appendChild(site);
            }
            results.appendChild(rowEl);
          }
          const groupBlock = (key, title, titleClass, countEls, list, render, hint) => {
            const open = this.openGroups.has(key);
            const group = document.createElement("div");
            group.className = "ts-group";
            group.dataset.tsGroup = key;
            const head = document.createElement("button");
            head.type = "button";
            head.className = "ts-group-head";
            const caret = document.createElement("span");
            caret.className = "ts-caret";
            caret.textContent = open ? "\u25BE" : "\u25B8";
            const name = document.createElement("span");
            name.className = titleClass;
            name.textContent = title;
            head.append(caret, name);
            for (const [text3, className] of countEls) {
              const count = document.createElement("span");
              count.className = `ts-count ${className}`;
              count.textContent = text3;
              head.appendChild(count);
            }
            head.addEventListener("click", () => {
              if (this.openGroups.has(key)) this.openGroups.delete(key);
              else this.openGroups.add(key);
              this.renderRunColumn();
            });
            group.appendChild(head);
            if (open) {
              const listEl = document.createElement("div");
              listEl.className = "ts-group-list";
              for (const row of list) listEl.appendChild(render(row));
              if (hint !== void 0) {
                const hintEl = document.createElement("div");
                hintEl.className = "ts-hint";
                hintEl.textContent = hint;
                listEl.appendChild(hintEl);
              }
              group.appendChild(listEl);
            }
            results.appendChild(group);
          };
          for (const { subject, rows: list } of groups.subjects) {
            groupBlock(`subject:${subject}`, subject, "ts-subject", [[`${list.length} \u2713`, "ts-count-pass"]], list, (row) => {
              const line = document.createElement("div");
              line.className = "ts-pass";
              line.textContent = `\u2713 ${restOf(row.label)}`;
              return line;
            });
          }
          if (groups.shapes.length > 0) {
            results.appendChild(this.sectionHeader(`skipped \xB7 ${groups.skipped} \xB7 by shape`, [], true));
            for (const { shape, rows: list } of groups.shapes) {
              const detail = list.find((row) => row.detail !== void 0)?.detail;
              groupBlock(`shape:${shape}`, shape, "ts-shape", [[`${list.length}`, "ts-count-skip"]], list, (row) => {
                const line = document.createElement("div");
                line.append(`\u25CC ${row.label}`);
                const link = this.spanLink(row.span);
                if (link) line.append(" \xB7 ", link);
                return line;
              }, detail);
            }
          }
        }
      };
    }
  });

  // tools/ide/web/testing-surface/src/log-main.ts
  var log_main_exports = {};
  function postToBridge(payload) {
    postToHost("testingSurface", JSON.stringify(payload));
  }
  function postGesture(gesture) {
    postToBridge({ [RUN_LOG_GESTURE_POST]: gesture });
  }
  function deliverRunSnapshot(text3) {
    const snapshot = readRunLogSnapshot(text3);
    if (snapshot !== void 0) view.show(snapshot);
  }
  var logWindow, view, queued;
  var init_log_main = __esm({
    "tools/ide/web/testing-surface/src/log-main.ts"() {
      "use strict";
      init_host_bridge();
      init_lens();
      init_run_log();
      init_run_snapshot();
      logWindow = window;
      view = new RunLogView({
        onVisitFailure: (target) => postGesture({ visit: target }),
        onStepFailure: (delta) => postGesture({ step: delta }),
        onFailuresOnly: (on) => postGesture({ failuresOnly: on }),
        onFailureFilter: (query) => postGesture({ failureFilter: query }),
        onOpenSource(file, line, range) {
          postToBridge({ openSource: openSourcePost(file, line, range) });
        },
        onApplyFix(fix) {
          postToBridge({ applyFix: applyFixPost(fix) });
        }
      });
      queued = logWindow.__sharpeeTestingSurface?.q ?? [];
      logWindow.__sharpeeTestingSurface = { runSnapshot: deliverRunSnapshot };
      view.ensureLayout();
      for (const text3 of queued) {
        if (typeof text3 === "string") deliverRunSnapshot(text3);
      }
    }
  });

  // packages/text-blocks/src/types.ts
  var init_types = __esm({
    "packages/text-blocks/src/types.ts"() {
      "use strict";
    }
  });

  // packages/text-blocks/src/guards.ts
  var init_guards = __esm({
    "packages/text-blocks/src/guards.ts"() {
      "use strict";
    }
  });

  // packages/text-blocks/src/brackets/platform-vocabulary.ts
  var VOCABULARY_NAMES, VOID_MACROS, LINE_START_NAMES, BLANK_LINE_NAMES, PLATFORM_VOCABULARY, PLATFORM_VOCABULARY_NAMES;
  var init_platform_vocabulary = __esm({
    "packages/text-blocks/src/brackets/platform-vocabulary.ts"() {
      "use strict";
      VOCABULARY_NAMES = [
        // Switches — apply on/off, no parameter.
        "em",
        "strong",
        "u",
        "st",
        "code",
        "super",
        "sub",
        // IF-semantic — entity classifiers retained from ADR-091.
        "item",
        "npc",
        "room",
        "direction",
        "command",
        "quote",
        // Class vocabulary — color-* starter palette.
        "color-red",
        "color-blue",
        "color-green",
        "color-yellow",
        "color-magenta",
        "color-cyan",
        "color-white",
        "color-grey",
        "color-black",
        // Class vocabulary — bgcolor-* matching set.
        "bgcolor-red",
        "bgcolor-blue",
        "bgcolor-green",
        "bgcolor-yellow",
        "bgcolor-magenta",
        "bgcolor-cyan",
        "bgcolor-white",
        "bgcolor-grey",
        "bgcolor-black",
        // Class vocabulary — size-*.
        "size-small",
        "size-large",
        // Class vocabulary — font-*.
        "font-mono",
        // Layout macros (ADR-183). `br`/`p` are void (no content); `indent`/`center`
        // accept an optional `=value` (level / width %); `right` is plain. All
        // presentation lives in the platform stylesheet, author-overridable en masse.
        "br",
        "p",
        "indent",
        "center",
        "right"
      ];
      VOID_MACROS = Object.freeze(
        /* @__PURE__ */ new Set(["br", "p"])
      );
      LINE_START_NAMES = Object.freeze(
        /* @__PURE__ */ new Set(["br", "indent", "center", "right"])
      );
      BLANK_LINE_NAMES = Object.freeze(
        /* @__PURE__ */ new Set(["p"])
      );
      PLATFORM_VOCABULARY = Object.freeze(
        new Set(VOCABULARY_NAMES)
      );
      PLATFORM_VOCABULARY_NAMES = Object.freeze([...VOCABULARY_NAMES]);
    }
  });

  // packages/text-blocks/src/brackets/resolver.ts
  var init_resolver = __esm({
    "packages/text-blocks/src/brackets/resolver.ts"() {
      "use strict";
      init_platform_vocabulary();
    }
  });

  // packages/text-blocks/src/brackets/reader.ts
  var init_reader = __esm({
    "packages/text-blocks/src/brackets/reader.ts"() {
      "use strict";
      init_resolver();
      init_platform_vocabulary();
    }
  });

  // packages/text-blocks/src/brackets/browser-classes.ts
  var PLATFORM_CLASS_PREFIX;
  var init_browser_classes = __esm({
    "packages/text-blocks/src/brackets/browser-classes.ts"() {
      "use strict";
      init_platform_vocabulary();
      PLATFORM_CLASS_PREFIX = "sharpee-";
    }
  });

  // packages/text-blocks/src/brackets/plain-text.ts
  function breaksFor(className) {
    if (!className.startsWith(PLATFORM_CLASS_PREFIX)) return 0;
    const name = className.slice(PLATFORM_CLASS_PREFIX.length);
    if (BLANK_LINE_NAMES.has(name)) return 2;
    if (LINE_START_NAMES.has(name)) return 1;
    return 0;
  }
  function append(text3, state) {
    if (state.pending === 0) {
      state.out += text3;
      return;
    }
    const words = text3.replace(/^ +/, "");
    if (words === "") return;
    if (state.out !== "") {
      state.out = state.out.replace(/ +$/, "") + "\n".repeat(state.pending);
    }
    state.pending = 0;
    state.out += words;
  }
  function walk(content, state) {
    for (const node of content) {
      if (typeof node === "string") {
        append(node, state);
        continue;
      }
      const breaks = "className" in node ? breaksFor(node.className) : 0;
      state.pending = Math.max(state.pending, breaks);
      walk(node.content, state);
      state.pending = Math.max(state.pending, breaks);
    }
  }
  function extractPlainText(content) {
    const state = { out: "", pending: 0 };
    walk(content, state);
    return state.out;
  }
  var init_plain_text = __esm({
    "packages/text-blocks/src/brackets/plain-text.ts"() {
      "use strict";
      init_browser_classes();
      init_platform_vocabulary();
    }
  });

  // packages/text-blocks/src/index.ts
  var init_src = __esm({
    "packages/text-blocks/src/index.ts"() {
      "use strict";
      init_types();
      init_types();
      init_guards();
      init_reader();
      init_resolver();
      init_platform_vocabulary();
      init_browser_classes();
      init_plain_text();
    }
  });

  // packages/transcript-tester/src/channel-assert.ts
  function proseTextOf(value) {
    return extractPlainText(asContent(value));
  }
  function asContent(value) {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.flatMap(asContent);
    if (value !== null && typeof value === "object" && "content" in value) {
      const node = value;
      const content = asContent(node.content);
      if (typeof node.className === "string" && Array.isArray(node.content)) {
        return [{ className: node.className, content }];
      }
      return content;
    }
    return [];
  }
  var init_channel_assert = __esm({
    "packages/transcript-tester/src/channel-assert.ts"() {
      "use strict";
      init_src();
    }
  });

  // packages/story-loader/src/event-id-map.ts
  var init_event_id_map = __esm({
    "packages/story-loader/src/event-id-map.ts"() {
      "use strict";
    }
  });

  // packages/story-loader/src/pin-grammar.ts
  function parsePin(expression) {
    const storyState = expression.match(STORY_STATE);
    if (storyState) {
      return { kind: "story-state", operator: storyState[1], state: storyState[2] };
    }
    const occurrence = expression.match(OCCURRENCE);
    if (occurrence) {
      const [, owner, trait, clauseKind, action, sound, actor, role, valueTail, counterpart, ordinal, count] = occurrence;
      const head = {
        clauseKind,
        action,
        ...actor === void 0 ? {} : { actor },
        ...role === void 0 ? {} : { role },
        ...sound === void 0 ? {} : { sound },
        ...valueTail === void 0 ? {} : { valueTail },
        ...counterpart === void 0 ? {} : { counterpart }
      };
      return {
        kind: "occurrence",
        owner: owner.trim(),
        ...trait === void 0 ? {} : { trait },
        head,
        ...ordinal === void 0 ? {} : { ordinal: Number(ordinal) },
        count: Number(count)
      };
    }
    const asked = expression.match(ASKED);
    if (asked) {
      const word = asked[2] === "many times" ? "many-times" : asked[2];
      return { kind: "topic-history", topic: asked[1].trim(), history: word };
    }
    const discussed = expression.match(DISCUSSED);
    if (discussed) {
      return { kind: "topic-history", topic: discussed[1].trim(), history: "discussed" };
    }
    const timerPhase = expression.match(TIMER_PHASE);
    if (timerPhase) {
      return { kind: "timer-phase", timer: timerPhase[1].trim(), what: timerPhase[2] };
    }
    const emitted = expression.match(EMITTED);
    if (emitted) {
      return { kind: "emitted", messageId: emitted[1] };
    }
    const equality = expression.match(DOTTED_EQUALITY);
    if (equality) {
      const [, rawEntity, property, operator, value] = equality;
      const entity = rawEntity.trim();
      if (property === "location") {
        return { kind: "location", entity, operator, place: value.trim() };
      }
      return { kind: "property", entity, property, operator, value: value.trim() };
    }
    const contains = expression.match(DOTTED_CONTAINS);
    if (contains) {
      const [, rawEntity, collection, operator, item] = contains;
      const entity = rawEntity.trim();
      return { kind: "contains", entity, collection, operator, item: item.trim() };
    }
    const gone = expression.match(GONE);
    if (gone) {
      return { kind: "gone", name: gone[1].trim(), negated: gone[2] !== void 0 };
    }
    const declared = expression.match(DECLARED_STATE);
    if (declared) {
      const [, name, negation, state] = declared;
      return { kind: "declared-state", name: name.trim(), negated: negation !== void 0, state };
    }
    const timerPosition = expression.match(TIMER_POSITION);
    if (timerPosition) {
      return { kind: "timer-position", timer: timerPosition[1].trim(), turn: timerPosition[2] };
    }
    return { kind: "unrecognized" };
  }
  var STORY_STATE, OCCURRENCE, ASKED, DISCUSSED, TIMER_PHASE, TIMER_POSITION, EMITTED, GONE, DOTTED_EQUALITY, DOTTED_CONTAINS, DECLARED_STATE;
  var init_pin_grammar = __esm({
    "packages/story-loader/src/pin-grammar.ts"() {
      "use strict";
      init_event_id_map();
      STORY_STATE = /^story\.state\s*(=|!=)\s*(\S+)$/;
      OCCURRENCE = /^(?:the\s+)?(.+?)(?:\s+trait\s+([\w-]+))?\s+(on|after)\s+([\w-]+)(?:\s+(?!by\s|as\s|to\s|with\s|#|occurrence\s)([\w-]+))?(?:\s+by\s+([\w-]+))?(?:\s+as\s+([\w-]+))?(?:\s+to\s+([\w-]+))?(?:\s+with\s+([\w-]+))?(?:\s+#(\d+))?\s+occurrence\s*=\s*(\d+)$/;
      ASKED = /^(.+?)\s+asked\s+(once|again|many times)$/;
      DISCUSSED = /^(.+?)\s+was\s+discussed$/;
      TIMER_PHASE = /^([\w.-]+)\s+has\s+(started|expired)$/;
      TIMER_POSITION = /^([\w.-]+)\s+at\s+([\w-]+)$/;
      EMITTED = /^emitted\s+(\S+)$/;
      GONE = /^(?:the\s+)?(.+?)\s+is\s+(not\s+)?gone$/;
      DOTTED_EQUALITY = /^(.+)\.([\w-]+)\s*(=|!=)\s*(.+)$/;
      DOTTED_CONTAINS = /^(.+)\.([\w-]+)\s+(contains|not-contains)\s+(.+)$/;
      DECLARED_STATE = /^(?:the\s+)?(.+?)\s+is\s+(not\s+)?(\S+)$/;
    }
  });

  // packages/story-loader/src/platform-state-reads.ts
  var init_platform_state_reads = __esm({
    "packages/story-loader/src/platform-state-reads.ts"() {
      "use strict";
    }
  });

  // packages/chord/src/clause-ids.ts
  var init_clause_ids = __esm({
    "packages/chord/src/clause-ids.ts"() {
      "use strict";
    }
  });

  // packages/transcript-tester/src/assertion-core.ts
  function synthesizePolicyAssertions(policy2, actualOutput, channelValues) {
    if (policy2 === "all-emitted-text") {
      return [{ type: "ok", block: actualOutput.replace(/\s+$/, "").split("\n") }];
    }
    const containsOf = (lines) => lines.length === 1 && !lines[0].includes('"') ? { type: "ok-contains", value: lines[0] } : { type: "ok-contains", block: lines };
    const nameLines = proseTextLinesOf(channelValues?.["room-name"]);
    const descriptionLines = proseTextLinesOf(channelValues?.["room-description"]);
    const assertions = [];
    if (policy2 === "room-name-and-description" && nameLines.length > 0) {
      assertions.push(containsOf(nameLines));
    }
    if (descriptionLines.length > 0) {
      assertions.push(containsOf(descriptionLines));
    }
    return assertions.length > 0 ? assertions : [{ type: "skip" }];
  }
  function proseTextLinesOf(values) {
    return (values ?? []).map(proseTextOf).map((s) => s.trim()).filter((s) => s.length > 0);
  }
  function firstStableProseLine(entries) {
    if (!Array.isArray(entries)) return void 0;
    const holdsChosenRun = (node) => {
      if (Array.isArray(node)) return node.some(holdsChosenRun);
      if (node === null || typeof node !== "object") return false;
      const record = node;
      return record.chosen === true || holdsChosenRun(record.content);
    };
    for (const entry of entries) {
      if (entry === null || typeof entry !== "object" || Array.isArray(entry)) continue;
      if (!Array.isArray(entry.content)) continue;
      if (holdsChosenRun(entry)) continue;
      const [line] = proseTextLinesOf([entry]);
      if (line !== void 0) return line;
    }
    return void 0;
  }
  var init_assertion_core = __esm({
    "packages/transcript-tester/src/assertion-core.ts"() {
      "use strict";
      init_channel_assert();
      init_pin_grammar();
      init_platform_state_reads();
      init_clause_ids();
    }
  });

  // packages/branch-tester/src/auto-assertion.ts
  function synthesizeOpeningAssertions(policy2, bootChannelValues) {
    if (policy2 === void 0 || bootChannelValues === void 0) return [];
    const assertions = [];
    const prologueLine = firstStableProseLine(bootChannelValues["prologue"]?.flat());
    if (prologueLine !== void 0) {
      assertions.push({
        type: "channel-contains",
        channelId: "prologue",
        value: prologueLine
      });
    }
    const info = bootChannelValues["info"]?.[0];
    if (info !== null && typeof info === "object" && !Array.isArray(info)) {
      const payload = info;
      if (typeof payload.title === "string" && payload.title.length > 0) {
        assertions.push({
          type: "channel-is",
          channelId: "info",
          channelPath: ["title"],
          channelExpected: payload.title
        });
      }
      if (typeof payload.description === "string" && payload.description.length > 0) {
        assertions.push({
          type: "channel-is",
          channelId: "info",
          channelPath: ["description"],
          channelExpected: payload.description
        });
      }
    }
    return assertions;
  }
  var DEFAULT_AUTO_ASSERTION_POLICY;
  var init_auto_assertion = __esm({
    "packages/branch-tester/src/auto-assertion.ts"() {
      "use strict";
      init_assertion_core();
      init_assertion_core();
      DEFAULT_AUTO_ASSERTION_POLICY = "room-name-and-description";
    }
  });

  // tools/ide/web/testing-surface/src/ending.ts
  function endingOf(captures) {
    const capture = (captures ?? []).find((c) => c.channel === "story-ending");
    if (!capture) return void 0;
    const value = capture.values.at(-1);
    if (value === null) return "live";
    if (typeof value === "object" && value !== void 0) {
      const kind = value.kind;
      if (kind === "victory" || kind === "defeat") return "ended";
    }
    return void 0;
  }
  function endingIdOf(captures) {
    if (endingOf(captures) !== "ended") return void 0;
    const value = (captures ?? []).find((c) => c.channel === "story-ending")?.values.at(-1);
    const id = value.messageId ?? value.cause;
    return typeof id === "string" && id.length > 0 ? id : void 0;
  }
  function blocksCommand(command) {
    const meta = /* @__PURE__ */ new Set(["restart", "restore", "quit", "undo"]);
    return !meta.has(command.trim().toLowerCase());
  }
  function endedPromptOf(ended, platform) {
    return ended ? { label: ENDED_PROMPT_LABEL, placeholder: ENDED_PROMPT_HINT } : platform;
  }
  var ENDED_PROMPT_LABEL, ENDED_PROMPT_HINT;
  var init_ending = __esm({
    "tools/ide/web/testing-surface/src/ending.ts"() {
      "use strict";
      ENDED_PROMPT_LABEL = "ended";
      ENDED_PROMPT_HINT = "the story ended on this line \u2014 branch from an earlier card to play on";
    }
  });

  // tools/ide/web/testing-surface/src/visit.ts
  function visitPlanOf(path, prefixLength) {
    const cut = Math.max(0, Math.min(prefixLength, path.length));
    const step = (s) => ({
      command: s.command,
      key: `${s.lineId}:${s.index}`
    });
    return {
      replay: path.slice(0, cut).map(step),
      live: path.slice(cut).map(step)
    };
  }
  var init_visit = __esm({
    "tools/ide/web/testing-surface/src/visit.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/line-verdict.ts
  function verdictOfResult(result) {
    if (result === void 0) return "none";
    if (result.stale) return "stale";
    switch (result.status) {
      case "passed":
        return "pass";
      case "failed":
      case "error":
        return "fail";
      case "unreached":
        return "unreached";
      case "skipped":
        return "none";
    }
  }
  function rollUpVerdicts(verdicts) {
    if (verdicts.length === 0) return "none";
    let worst = SEVERITY.length - 1;
    for (const verdict of verdicts) worst = Math.min(worst, SEVERITY.indexOf(verdict));
    return SEVERITY[worst];
  }
  var SEVERITY;
  var init_line_verdict = __esm({
    "tools/ide/web/testing-surface/src/line-verdict.ts"() {
      "use strict";
      SEVERITY = ["fail", "unreached", "stale", "none", "pass"];
    }
  });

  // packages/branch-tester/src/tree-document.ts
  function createSegmentId(random = Math.random) {
    let id = "";
    for (let index = 0; index < SEGMENT_ID_LENGTH; index++) {
      id += SEGMENT_ID_ALPHABET[Math.floor(random() * SEGMENT_ID_ALPHABET.length)];
    }
    return id;
  }
  function emptyTreeDocument(story, seed2, id) {
    return { version: TREE_DOCUMENT_VERSION, story, seed: seed2, id, cards: [] };
  }
  function ensureSegmentIds(document2, generateId = () => createSegmentId()) {
    const taken = new Set(collectSegmentIds(document2));
    let allocated = 0;
    const fresh = () => {
      for (; ; ) {
        const id = generateId();
        if (!taken.has(id)) {
          taken.add(id);
          return id;
        }
      }
    };
    const walk2 = (cards2) => {
      cards2.forEach((card, index) => {
        if (card.id === void 0) {
          card.id = fresh();
          allocated++;
        }
        const branches = card.branches ?? [];
        if (branches.length > 0 && index < cards2.length - 1 && card.continuation === void 0) {
          card.continuation = fresh();
          allocated++;
        }
        for (const branch of branches) walk2(branch.cards);
      });
    };
    walk2(document2.cards);
    return allocated;
  }
  function segmentTree(document2) {
    const files = {};
    files[TREE_MANIFEST_FILE_NAME] = canonicalJson({
      version: TREE_DOCUMENT_VERSION,
      story: document2.story,
      seed: document2.seed,
      ...document2.claims !== void 0 ? { claims: document2.claims } : {}
    });
    const cardIds = /* @__PURE__ */ new Set();
    const emit = (id, cards2, parent) => {
      if (files[segmentFileNameOf(id)] !== void 0) {
        throw new Error(`segment id '${id}' is used by two segments`);
      }
      const run = [];
      for (let index = 0; index < cards2.length; index++) {
        const card = cards2[index];
        if (card.id === void 0) {
          throw new Error(`the card at '${id}'[${index}] has no id \u2014 mint it with ensureSegmentIds`);
        }
        if (cardIds.has(card.id)) throw new Error(`card id '${card.id}' is used by two cards`);
        cardIds.add(card.id);
        run.push(persistedCardOf(card));
        const branches = card.branches ?? [];
        if (branches.length === 0) continue;
        write(id, run, parent);
        branches.forEach((branch, position) => emit(branch.id, branch.cards, { id, ordinal: position + 1 }));
        const rest = cards2.slice(index + 1);
        if (rest.length > 0) {
          if (card.continuation === void 0) {
            throw new Error(`the fork card at '${id}'[${index}] has cards after it and no continuation id`);
          }
          emit(card.continuation, rest, { id, ordinal: 0 });
        }
        return;
      }
      write(id, run, parent);
    };
    const write = (id, run, parent) => {
      files[segmentFileNameOf(id)] = canonicalJson({
        id,
        ...parent !== void 0 ? { parent: parent.id, ordinal: parent.ordinal } : {},
        cards: run
      });
    };
    emit(document2.id, document2.cards);
    for (const cardId of cardIds) {
      if (files[segmentFileNameOf(cardId)] !== void 0) {
        throw new Error(`id '${cardId}' is used by both a segment and a card`);
      }
    }
    return files;
  }
  function assembleTree(files) {
    const manifestText = files[TREE_MANIFEST_FILE_NAME];
    if (manifestText === void 0) {
      return { status: "malformed", message: `the tree has no ${TREE_MANIFEST_FILE_NAME}` };
    }
    const manifest = readManifest(manifestText);
    if (manifest.status !== "ok") return manifest;
    const segments = /* @__PURE__ */ new Map();
    for (const name of Object.keys(files).sort(byCodeUnit)) {
      if (name === TREE_MANIFEST_FILE_NAME || name.startsWith(".")) continue;
      const read = readSegment(name, files[name]);
      if (typeof read === "string") return { status: "malformed", message: read };
      segments.set(read.id, read);
    }
    const shape = linkSegments(segments);
    if (typeof shape === "string") return { status: "malformed", message: shape };
    const cardOwners = /* @__PURE__ */ new Map();
    for (const segment of segments.values()) {
      for (const card of segment.cards) {
        const id = card.id;
        if (segments.has(id)) {
          return { status: "malformed", message: `card id '${id}' in '${segment.id}' is also a segment's id` };
        }
        const owner = cardOwners.get(id);
        if (owner === segment.id) {
          return { status: "malformed", message: `card id '${id}' appears twice in '${segment.id}'` };
        }
        if (owner !== void 0) {
          return { status: "malformed", message: `card id '${id}' appears in both '${owner}' and '${segment.id}'` };
        }
        cardOwners.set(id, segment.id);
      }
    }
    const build = (segment) => {
      const cards2 = segment.cards.map((card) => ({ ...card }));
      const children = shape.children.get(segment.id);
      if (children === void 0) return cards2;
      const fork = cards2[cards2.length - 1];
      fork.branches = children.branches.map((child) => ({ id: child.id, cards: build(child) }));
      if (children.continuation !== void 0) {
        fork.continuation = children.continuation.id;
        cards2.push(...build(children.continuation));
      }
      return cards2;
    };
    return {
      status: "ok",
      document: {
        version: TREE_DOCUMENT_VERSION,
        story: manifest.story,
        seed: manifest.seed,
        ...manifest.claims !== void 0 ? { claims: manifest.claims } : {},
        id: shape.root.id,
        cards: build(shape.root)
      }
    };
  }
  function diffTreeFiles(previous, next) {
    const written = {};
    for (const name of Object.keys(next).sort(byCodeUnit)) {
      if (previous[name] !== next[name]) written[name] = next[name];
    }
    const removed = Object.keys(previous).filter((name) => next[name] === void 0 && !name.startsWith(".")).sort(byCodeUnit);
    return { written, removed };
  }
  function shapeOf(commands) {
    const runs = [];
    for (let i = 0; i < commands.length; ) {
      let j = i;
      while (j < commands.length && commands[j] === commands[i]) j += 1;
      runs.push(j - i === 1 ? commands[i] : `${commands[i]} \xD7${j - i}`);
      i = j;
    }
    return runs.slice(0, SHAPE_RUNS).join(" \u203A ") + (runs.length > SHAPE_RUNS ? " \u2026" : "");
  }
  function typedCommandsOf(cards2) {
    return cards2.filter((card) => card.type === "turn" && card.command !== void 0).map((card) => card.command);
  }
  function branchNameOf(own, siblings) {
    if (own.length === 0) return { name: EMPTY_LINE_NAME, kind: "empty" };
    if (siblings.length === 0) return { name: own[0], kind: "distinctive" };
    const share = /* @__PURE__ */ new Map();
    for (const command of new Set(own)) {
      share.set(command, siblings.filter((sibling) => sibling.includes(command)).length);
    }
    const rarest = Math.min(...share.values());
    if (rarest <= siblings.length * DISTINCTIVE_SHARE) {
      const candidates = own.filter((command) => share.get(command) === rarest);
      return { name: candidates[candidates.length - 1], kind: "distinctive" };
    }
    return { name: shapeOf(own), kind: "shape" };
  }
  function lineNamesOf(doc) {
    const names = /* @__PURE__ */ new Map([[doc.id, { name: MAIN_LINE_NAME, kind: "main" }]]);
    const walk2 = (cards2) => {
      for (const card of cards2) {
        const branches = card.branches ?? [];
        if (branches.length === 0) continue;
        const sequences = branches.map((branch) => typedCommandsOf(branch.cards));
        const named = branches.map((_, index) => branchNameOf(sequences[index], sequences.filter((_2, other) => other !== index)));
        const uses = /* @__PURE__ */ new Map();
        for (const { name } of named) uses.set(name, (uses.get(name) ?? 0) + 1);
        branches.forEach((branch, index) => {
          const { name, kind } = named[index];
          names.set(branch.id, (uses.get(name) ?? 0) > 1 ? { name: `${name} (${index + 1})`, kind } : { name, kind });
        });
        for (const branch of branches) walk2(branch.cards);
      }
    };
    walk2(doc.cards);
    return names;
  }
  function lineNameOf(doc, lineId) {
    return lineNamesOf(doc).get(lineId)?.name ?? lineId;
  }
  function segmentFileNameOf(id) {
    return `${id}.json`;
  }
  function persistedCardOf(card) {
    const { branches: _branches, continuation: _continuation, ...persisted } = card;
    return persisted;
  }
  function canonicalJson(value) {
    return `${JSON.stringify(sortKeysDeep(value), null, 2)}
`;
  }
  function parseJson(text3) {
    try {
      return { ok: true, value: JSON.parse(text3) };
    } catch (error) {
      return {
        ok: false,
        message: `not valid JSON: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
  function readManifest(text3) {
    const parsed = parseJson(text3);
    if (!parsed.ok) return { status: "malformed", message: `${TREE_MANIFEST_FILE_NAME} is ${parsed.message}` };
    const manifest = parsed.value;
    if (!isPlainObject(manifest)) {
      return { status: "malformed", message: `${TREE_MANIFEST_FILE_NAME} is not a JSON object` };
    }
    const version = manifest["version"];
    if (typeof version !== "number" || !Number.isInteger(version)) {
      return { status: "malformed", message: `'version' must be an integer` };
    }
    if (version > TREE_DOCUMENT_VERSION) {
      return {
        status: "refused",
        message: `this test tree is version ${version}; this build reads up to version ${TREE_DOCUMENT_VERSION} \u2014 update Sharpee to open it`
      };
    }
    if (version < TREE_DOCUMENT_VERSION) {
      return { status: "malformed", message: `unknown test tree version ${version}` };
    }
    const unknownKey = firstUnknownKey(manifest, ["version", "story", "seed", "claims"]);
    if (unknownKey !== void 0) {
      return { status: "malformed", message: `unknown key '${unknownKey}' in ${TREE_MANIFEST_FILE_NAME}` };
    }
    const story = manifest["story"];
    if (typeof story !== "string" || story === "") {
      return { status: "malformed", message: `'story' must be a non-empty string` };
    }
    const seed2 = manifest["seed"];
    if (typeof seed2 !== "number" || !Number.isInteger(seed2)) {
      return { status: "malformed", message: `'seed' must be an integer` };
    }
    const claims = manifest["claims"];
    if (claims !== void 0 && (typeof claims !== "string" || claims === "")) {
      return { status: "malformed", message: `'claims' must be a non-empty path when present` };
    }
    return { status: "ok", story, seed: seed2, ...claims !== void 0 ? { claims } : {} };
  }
  function readSegment(name, text3) {
    const id = name.endsWith(".json") ? name.slice(0, -".json".length) : "";
    if (!SEGMENT_ID_PATTERN.test(id)) {
      return `'${name}' is neither ${TREE_MANIFEST_FILE_NAME} nor a segment file ('<8 lowercase letters or digits>.json')`;
    }
    const parsed = parseJson(text3);
    if (!parsed.ok) return `'${name}' is ${parsed.message}`;
    const segment = parsed.value;
    if (!isPlainObject(segment)) return `'${name}' is not a JSON object`;
    const unknownKey = firstUnknownKey(segment, ["id", "parent", "ordinal", "cards"]);
    if (unknownKey !== void 0) return `unknown key '${unknownKey}' in '${name}'`;
    if (segment["id"] !== id) return `'${name}' carries id '${String(segment["id"])}' \u2014 a segment's file is named by its id`;
    const parent = segment["parent"];
    const ordinal = segment["ordinal"];
    if (parent === void 0 !== (ordinal === void 0)) {
      return `'${name}' must carry both 'parent' and 'ordinal', or neither (the root)`;
    }
    if (parent !== void 0 && (typeof parent !== "string" || !SEGMENT_ID_PATTERN.test(parent))) {
      return `'${name}.parent' must be a segment id`;
    }
    if (ordinal !== void 0 && (typeof ordinal !== "number" || !Number.isInteger(ordinal) || ordinal < 0)) {
      return `'${name}.ordinal' must be a non-negative integer`;
    }
    const problem = validateCards(segment["cards"], `${id}.cards`);
    if (problem !== void 0) return problem;
    return {
      id,
      ...parent !== void 0 ? { parent, ordinal } : {},
      cards: segment["cards"]
    };
  }
  function linkSegments(segments) {
    const roots = [...segments.values()].filter((segment) => segment.parent === void 0);
    if (roots.length === 0) return "the tree has no root segment (every segment names a parent)";
    if (roots.length > 1) {
      return `the tree has ${roots.length} root segments: ${roots.map((root) => root.id).join(", ")}`;
    }
    const byParent = /* @__PURE__ */ new Map();
    for (const segment of segments.values()) {
      if (segment.parent === void 0) continue;
      if (!segments.has(segment.parent)) {
        return `segment '${segment.id}' names parent '${segment.parent}', which no segment in the tree carries`;
      }
      const siblings = byParent.get(segment.parent) ?? [];
      siblings.push(segment);
      byParent.set(segment.parent, siblings);
    }
    const children = /* @__PURE__ */ new Map();
    for (const [parentId, siblings] of byParent) {
      siblings.sort((a, b) => a.ordinal - b.ordinal);
      for (let index = 1; index < siblings.length; index++) {
        if (siblings[index].ordinal === siblings[index - 1].ordinal) {
          return `segments '${siblings[index - 1].id}' and '${siblings[index].id}' both descend from '${parentId}' at ordinal ${siblings[index].ordinal}`;
        }
      }
      const continuation = siblings[0].ordinal === 0 ? siblings[0] : void 0;
      const branches = continuation !== void 0 ? siblings.slice(1) : siblings;
      if (branches.length === 0) {
        return `segment '${continuation.id}' continues '${parentId}', whose last card is not a fork (no branch descends from it)`;
      }
      if (continuation !== void 0 && continuation.cards.length === 0) {
        return `continuation segment '${continuation.id}' has no cards`;
      }
      if (segments.get(parentId).cards.length === 0) {
        return `segment '${parentId}' has descendants but no cards to fork from`;
      }
      children.set(parentId, { branches, ...continuation !== void 0 ? { continuation } : {} });
    }
    let reached = 0;
    const visit = (segment) => {
      reached++;
      const own = children.get(segment.id);
      for (const child of own?.branches ?? []) visit(child);
      if (own?.continuation !== void 0) visit(own.continuation);
    };
    visit(roots[0]);
    if (reached !== segments.size) {
      const unreachable = segments.size - reached;
      return `${unreachable} segment${unreachable === 1 ? "" : "s"} cannot be reached from the root (their parents form a cycle)`;
    }
    return { root: roots[0], children };
  }
  function collectSegmentIds(document2) {
    const ids = [document2.id];
    const walk2 = (cards2) => {
      for (const card of cards2) {
        if (card.id !== void 0) ids.push(card.id);
        if (card.continuation !== void 0) ids.push(card.continuation);
        for (const branch of card.branches ?? []) {
          ids.push(branch.id);
          walk2(branch.cards);
        }
      }
    };
    walk2(document2.cards);
    return ids;
  }
  function byCodeUnit(a, b) {
    if (a < b) return -1;
    return a > b ? 1 : 0;
  }
  function sortKeysDeep(value) {
    if (Array.isArray(value)) return value.map(sortKeysDeep);
    if (isPlainObject(value)) {
      const sorted = {};
      for (const key of Object.keys(value).sort(byCodeUnit)) {
        sorted[key] = sortKeysDeep(value[key]);
      }
      return sorted;
    }
    return value;
  }
  function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function validateCards(value, path) {
    if (!Array.isArray(value)) return `'${path}' must be an array`;
    for (let index = 0; index < value.length; index++) {
      const problem = validateCard(value[index], `${path}[${index}]`);
      if (problem !== void 0) return problem;
    }
    return void 0;
  }
  function validateCard(value, path) {
    if (!isPlainObject(value)) return `'${path}' must be an object`;
    const unknownKey = firstUnknownKey(value, ["id", "type", "command", "assertions", "skip", "ending", "locks"]);
    if (unknownKey !== void 0) return `unknown key '${unknownKey}' in '${path}'`;
    const type = value["type"];
    if (type !== "opening" && type !== "turn") {
      const found = typeof type === "string" ? `'${type}'` : "missing or not a string";
      return `'${path}.type' is ${found}; a card's type is 'opening' or 'turn'`;
    }
    if (type === "turn") {
      if (typeof value["command"] !== "string" || value["command"] === "") {
        return `'${path}' is a turn and must carry a non-empty 'command'`;
      }
    } else {
      if (value["command"] !== void 0) {
        return `'${path}' is type '${type}' and must not carry a 'command'`;
      }
      if (value["ending"] !== void 0) {
        return `'${path}' is type '${type}' and cannot be an END STATE card`;
      }
    }
    if (value["ending"] !== void 0 && (typeof value["ending"] !== "string" || value["ending"] === "")) {
      return `'${path}.ending' must be a non-empty ending id`;
    }
    if (value["skip"] !== void 0 && typeof value["skip"] !== "boolean") {
      return `'${path}.skip' must be a boolean`;
    }
    const locks = value["locks"];
    if (locks !== void 0) {
      if (!Array.isArray(locks) || locks.length === 0 || locks.some((name) => typeof name !== "string" || name === "")) {
        return `'${path}.locks' must be a non-empty array of claim names`;
      }
      if (type !== "turn") return `'${path}' is type '${type}' and cannot carry 'locks'`;
    }
    if (value["assertions"] !== void 0) {
      const problem = validateAssertions(value["assertions"], `${path}.assertions`);
      if (problem !== void 0) return problem;
    }
    if (typeof value["id"] !== "string" || !SEGMENT_ID_PATTERN.test(value["id"])) {
      return `'${path}' must carry an 'id' of 8 lowercase letters or digits`;
    }
    return void 0;
  }
  function validateAssertions(value, path) {
    if (!isPlainObject(value)) return `'${path}' must be an object`;
    const unknownKey = firstUnknownKey(value, [
      "contains",
      "notContains",
      "exact",
      "states",
      "events",
      "channels"
    ]);
    if (unknownKey !== void 0) return `unknown assertion family '${unknownKey}' in '${path}'`;
    for (const family of ["contains", "notContains", "exact", "states", "events"]) {
      const entries = value[family];
      if (entries === void 0) continue;
      if (!Array.isArray(entries) || entries.some((entry) => typeof entry !== "string")) {
        return `'${path}.${family}' must be an array of strings`;
      }
    }
    const channels = value["channels"];
    if (channels !== void 0) {
      if (!Array.isArray(channels)) return `'${path}.channels' must be an array`;
      for (let index = 0; index < channels.length; index++) {
        const problem = validateChannelAssertion(channels[index], `${path}.channels[${index}]`);
        if (problem !== void 0) return problem;
      }
    }
    return void 0;
  }
  function validateChannelAssertion(value, path) {
    if (!isPlainObject(value)) return `'${path}' must be an object`;
    const unknownKey = firstUnknownKey(value, ["id", "contains", "is"]);
    if (unknownKey !== void 0) return `unknown key '${unknownKey}' in '${path}'`;
    if (typeof value["id"] !== "string" || value["id"] === "") {
      return `'${path}.id' must be a non-empty channel id`;
    }
    const hasContains = value["contains"] !== void 0;
    const hasIs = value["is"] !== void 0;
    if (hasContains === hasIs) {
      return `'${path}' must carry exactly one of 'contains' or 'is'`;
    }
    if (hasContains) {
      const entries = value["contains"];
      if (!Array.isArray(entries) || entries.some((entry) => typeof entry !== "string")) {
        return `'${path}.contains' must be an array of strings`;
      }
    }
    if (hasIs && typeof value["is"] !== "string") {
      return `'${path}.is' must be a string`;
    }
    return void 0;
  }
  function firstUnknownKey(value, allowed) {
    return Object.keys(value).find((key) => !allowed.includes(key));
  }
  function turnOfCard(document2, cardId) {
    const visit = (cards2, before) => {
      let typed = before;
      for (const card of cards2) {
        if (card.type === "turn") typed += 1;
        if (card.id === cardId) return card.type === "turn" ? typed : void 0;
        for (const branch of card.branches ?? []) {
          const found = visit(branch.cards, typed);
          if (found !== void 0) return found;
        }
      }
      return void 0;
    };
    return visit(document2.cards, 0);
  }
  function lockOnCard(document2, cardId, name) {
    const visit = (cards2) => {
      for (const card of cards2) {
        if (card.id === cardId) {
          if (card.locks?.includes(name)) return "already";
          card.locks = [...card.locks ?? [], name];
          return "locked";
        }
        for (const branch of card.branches ?? []) {
          const found2 = visit(branch.cards);
          if (found2 !== void 0) return found2;
        }
      }
      return void 0;
    };
    const found = visit(document2.cards);
    if (found === void 0) throw new Error(`no card ${cardId} in the tree`);
    return found === "locked";
  }
  function renameEmittedClaims(document2, from, to, things, cards2) {
    for (const [label, name] of [["from", from], ["to", to]]) {
      if (name === "" || /\s/.test(name)) {
        throw new Error(`renameEmittedClaims: '${label}' must be one word, got ${JSON.stringify(name)}`);
      }
    }
    const renamedIds = /* @__PURE__ */ new Map([[from, to]]);
    for (const thing of things) renamedIds.set(`${thing}.${from}`, `${thing}.${to}`);
    const only = cards2 === void 0 ? void 0 : new Set(cards2);
    const changed = [];
    const renameClaim = (claim) => {
      const pin = parsePin(claim);
      if (pin.kind !== "emitted") return claim;
      const renamed = renamedIds.get(pin.messageId);
      return renamed === void 0 ? claim : claim.slice(0, claim.length - pin.messageId.length) + renamed;
    };
    const renamedStates = (card) => {
      const states = card.assertions?.states;
      if (states === void 0) return void 0;
      if (only !== void 0 && (card.id === void 0 || !only.has(card.id))) return void 0;
      const renamed = states.map(renameClaim);
      return renamed.some((claim, index) => claim !== states[index]) ? renamed : void 0;
    };
    const renameCards = (line) => line.map((card) => {
      const next = { ...card };
      const states = renamedStates(card);
      if (states !== void 0) {
        if (card.id === void 0) throw new Error("renameEmittedClaims: a card with no id cannot be renamed in");
        changed.push(card.id);
        next.assertions = { ...card.assertions, states };
      }
      if (card.branches !== void 0) {
        next.branches = card.branches.map((branch) => ({ ...branch, cards: renameCards(branch.cards) }));
      }
      return next;
    });
    return { document: { ...document2, cards: renameCards(document2.cards) }, cards: changed };
  }
  var TREE_DOCUMENT_VERSION, TREE_MANIFEST_FILE_NAME, SEGMENT_ID_PATTERN, SEGMENT_ID_ALPHABET, SEGMENT_ID_LENGTH, MAIN_LINE_NAME, DISTINCTIVE_SHARE, SHAPE_RUNS, EMPTY_LINE_NAME;
  var init_tree_document = __esm({
    "packages/branch-tester/src/tree-document.ts"() {
      "use strict";
      init_pin_grammar();
      TREE_DOCUMENT_VERSION = 3;
      TREE_MANIFEST_FILE_NAME = "manifest.json";
      SEGMENT_ID_PATTERN = /^[a-z0-9]{8}$/;
      SEGMENT_ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
      SEGMENT_ID_LENGTH = 8;
      MAIN_LINE_NAME = "main line";
      DISTINCTIVE_SHARE = 1 / 3;
      SHAPE_RUNS = 5;
      EMPTY_LINE_NAME = "(no turns yet)";
    }
  });

  // tools/ide/web/testing-surface/src/outline.ts
  function narrowOutline(outline2, keep) {
    const forks = outline2.forks.map((fork) => ({ ...fork, lines: fork.lines.filter((line) => keep.has(line.lineId)) })).filter((fork) => fork.lines.length > 0);
    const rootKept = keep.has(outline2.root.lineId);
    const lineCount = forks.reduce((n, fork) => n + fork.lines.length, rootKept ? 1 : 0);
    return { outline: { root: outline2.root, forks, lineCount }, rootKept };
  }
  function assertedLocation(card) {
    for (const state of card.assertions?.states ?? []) {
      const match = PLAYER_LOCATION.exec(state);
      if (match) return match[1];
    }
    return void 0;
  }
  function turnsOf(cards2) {
    return cards2.filter((card) => card.type === "turn");
  }
  function lineOf(cards2, lineId, names) {
    const turns2 = turnsOf(cards2);
    const commands = turns2.map((turn) => turn.command ?? "");
    let destination;
    for (const card of turns2) {
      const here = assertedLocation(card);
      if (here !== void 0) destination = here;
    }
    const derived = names.get(lineId) ?? { name: lineId, kind: "distinctive" };
    const line = { lineId, name: derived.name, nameKind: derived.kind, turns: turns2.length };
    if (turns2.length > 0) {
      line.start = commands[0];
      line.end = commands[commands.length - 1];
    }
    if (destination !== void 0) line.destination = destination;
    return line;
  }
  function outlineOf(doc) {
    const forks = [];
    const walk2 = (cards2, lineId, depth, turnsBefore, entering) => {
      let here = entering;
      let turn = turnsBefore;
      for (const card of cards2) {
        if (card.type === "turn") turn += 1;
        const asserted = assertedLocation(card);
        if (asserted !== void 0) here = asserted;
        const branches = card.branches ?? [];
        if (branches.length === 0) continue;
        const fork = {
          depth,
          turn,
          locationAsserted: asserted !== void 0,
          parentLineId: lineId,
          lines: branches.map((branch) => lineOf(branch.cards, branch.id, names))
        };
        if (card.command !== void 0) fork.command = card.command;
        if (here !== void 0) fork.location = here;
        forks.push(fork);
        for (const branch of branches) walk2(branch.cards, branch.id, depth + 1, turn, here);
      }
    };
    const names = lineNamesOf(doc);
    const root = lineOf(doc.cards, doc.id, names);
    walk2(doc.cards, doc.id, 0, 0, void 0);
    const lineCount = 1 + forks.reduce((total, fork) => total + fork.lines.length, 0);
    return { root, forks, lineCount };
  }
  function positionOf(outline2, lineId) {
    const forkOf = /* @__PURE__ */ new Map();
    for (const fork of outline2.forks) {
      for (const line of fork.lines) forkOf.set(line.lineId, { fork, line });
    }
    const steps = [];
    const seen = /* @__PURE__ */ new Set();
    let at = forkOf.get(lineId);
    while (at !== void 0 && !seen.has(at.line.lineId)) {
      seen.add(at.line.lineId);
      const step = { lineId: at.line.lineId, name: at.line.name };
      if (at.fork.command !== void 0) step.forkCommand = at.fork.command;
      steps.unshift(step);
      at = forkOf.get(at.fork.parentLineId);
    }
    return { steps };
  }
  var PLAYER_LOCATION;
  var init_outline = __esm({
    "tools/ide/web/testing-surface/src/outline.ts"() {
      "use strict";
      init_tree_document();
      PLAYER_LOCATION = /^\s*player\.location\s*=\s*(.+?)\s*$/;
    }
  });

  // tools/ide/web/testing-surface/src/failures.ts
  function failureStopsOf(run) {
    const stops = [];
    run.derived.forEach((row, index) => {
      if (row.status !== "failed" && row.status !== "error") return;
      const message = row.status === "error" ? `error${row.detail !== void 0 ? `: ${row.detail}` : ""}` : row.failure ?? row.detail ?? "failed";
      stops.push({ kind: "derived", index, label: row.label, message, stale: run.derivedStale === true });
    });
    for (const [lineId, result] of run.results) {
      if (result.status !== "failed" && result.status !== "error") continue;
      const label = result.label ?? run.labels.get(lineId) ?? lineId;
      const stale = result.stale === true;
      const failing = result.commands.map((command, index) => ({ command, index })).filter(({ command }) => isFailingCard(command));
      if (failing.length === 0) {
        stops.push({ kind: "card", lineId, label, message: result.firstFailure?.message ?? result.status, stale });
        continue;
      }
      for (const { command, index } of failing) {
        stops.push({
          kind: "card",
          lineId,
          ...command.cardId !== void 0 ? { cardId: command.cardId } : {},
          command: index,
          label: `${label} \xB7 ${command.input}`,
          message: command.failure ?? "failed",
          stale
        });
      }
    }
    return stops;
  }
  function isFailingCard(command) {
    return !command.passed && !command.skipped;
  }
  function filterStops(stops, query) {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) return [...stops];
    return stops.filter((stop) => stop.label.toLowerCase().includes(needle) || stop.message.toLowerCase().includes(needle));
  }
  function stepIndex(count, current, delta) {
    if (count <= 0) return void 0;
    if (current === void 0 || current < 0 || current >= count) return delta === 1 ? 0 : count - 1;
    return (current + delta + count) % count;
  }
  function failureCountText(stops) {
    if (stops.length === 0) return "no failures";
    const stale = stops.filter((stop) => stop.stale).length;
    const text3 = `${stops.length} failing`;
    return stale > 0 ? `${text3}, ${stale} edited since run` : text3;
  }
  function failureHeaderOf(run, walk2) {
    const stops = filterStops(failureStopsOf(run), walk2.query);
    const at = walk2.index !== void 0 ? stops[walk2.index] : void 0;
    return {
      count: failureCountText(stops),
      canStep: stops.length > 0,
      only: walk2.only,
      query: walk2.query,
      ...at?.kind === "derived" ? { derivedStop: at.index } : {}
    };
  }
  function narrowedLineIds(run, query) {
    const needle = query.trim().toLowerCase();
    const kept = /* @__PURE__ */ new Set();
    if (needle.length === 0) {
      for (const [lineId, result] of run.results) if (isNarrowable(result)) kept.add(lineId);
      return kept;
    }
    for (const stop of filterStops(failureStopsOf(run), query)) {
      if (stop.kind === "card") kept.add(stop.lineId);
    }
    for (const [lineId, result] of run.results) {
      if (result.status === "unreached" && (result.firstFailure?.message ?? "").toLowerCase().includes(needle)) kept.add(lineId);
    }
    return kept;
  }
  function isNarrowable(result) {
    return result.status === "failed" || result.status === "error" || result.status === "unreached";
  }
  var init_failures = __esm({
    "tools/ide/web/testing-surface/src/failures.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/outline-view.ts
  function renderPosition(host, position) {
    host.replaceChildren(span("ts-position-step ts-position-root", MAIN_LINE_NAME));
    for (const step of position.steps) {
      host.append(span("ts-position-sep", "\u203A"));
      const el = span("ts-position-step", "");
      if (step.forkCommand !== void 0) {
        el.append(span("ts-position-fork", step.forkCommand), span("ts-position-arrow", " \u2192 "));
      }
      el.append(span("ts-position-name", step.name));
      host.append(el);
    }
    host.title = position.steps.length === 0 ? "you are on the main line" : `you are ${position.steps.length} fork${position.steps.length === 1 ? "" : "s"} down from the main line`;
  }
  function verdictMark(verdict) {
    return VERDICT_MARK[verdict];
  }
  function tinted(pill, verdict) {
    if (verdict === "none") return pill;
    pill.classList.add(`ts-verdict-${verdict}`);
    pill.dataset.verdict = verdict;
    if (!pill.title) pill.title = VERDICT_TITLE[verdict];
    const mark = span(`ts-verdict-mark ts-verdict-mark-${verdict}`, verdictMark(verdict));
    (pill.querySelector(".ts-outline-row") ?? pill).prepend(mark);
    return pill;
  }
  function span(className, text3) {
    const el = document.createElement("span");
    el.className = className;
    el.textContent = text3;
    return el;
  }
  function forkHeadingText(fork) {
    const where = fork.turn === 0 ? "fork at the opening" : `fork at turn ${fork.turn}`;
    return fork.location === void 0 ? where : `${where} \xB7 ${fork.location}`;
  }
  function linesText(count) {
    return `${count} line${count === 1 ? "" : "s"}`;
  }
  function forkTitle(fork) {
    const from = fork.command === void 0 ? "the opening" : `> ${fork.command}`;
    return `${linesText(fork.lines.length)} continue from ${from}`;
  }
  var OutlineView, VERDICT_TITLE, VERDICT_MARK;
  var init_outline_view = __esm({
    "tools/ide/web/testing-surface/src/outline-view.ts"() {
      "use strict";
      init_line_verdict();
      init_tree_document();
      init_outline();
      OutlineView = class {
        constructor(delegate) {
          this.delegate = delegate;
        }
        host = null;
        /** Fork points the author has opened, keyed by position in the outline. */
        expanded = /* @__PURE__ */ new Set();
        /** Adopt the column element `CardsView.ensureLayout` built. */
        attach(host) {
          this.host = host;
        }
        /**
         * Redraw the column.
         *
         * @param outline    the manifest, derived fresh from the document
         * @param activeLine the line the session is on
         * @param verdictOf  each line's verdict from the last run; every line is
         *   `none` (untinted) when omitted
         */
        render(full, activeLine, verdictOf = () => "none", keep) {
          if (!this.host) return;
          this.host.replaceChildren();
          const narrowed = keep !== void 0 ? narrowOutline(full, keep) : void 0;
          const outline2 = narrowed?.outline ?? full;
          this.host.appendChild(narrowed !== void 0 ? this.narrowedSummary(outline2) : this.summary(outline2));
          if (narrowed === void 0 || narrowed.rootKept) {
            this.host.appendChild(tinted(this.rootPill(outline2.root, activeLine), verdictOf(outline2.root.lineId)));
          }
          outline2.forks.forEach((fork, index) => {
            const open = narrowed !== void 0 || this.expanded.has(index);
            const heading = rollUpVerdicts(fork.lines.map((line) => verdictOf(line.lineId)));
            this.host.appendChild(tinted(this.forkPill(fork, index, open), heading));
            if (!open) return;
            for (const line of fork.lines) {
              this.host.appendChild(
                tinted(this.linePill(line, fork.depth + 1, activeLine), verdictOf(line.lineId))
              );
            }
          });
        }
        /** One line of counts — what the tree is, before anything is run. */
        summary(outline2) {
          const el = document.createElement("div");
          el.className = "ts-outline-summary";
          const forks = outline2.forks.length;
          el.textContent = `${outline2.lineCount} line${outline2.lineCount === 1 ? "" : "s"} \xB7 ${forks} fork point${forks === 1 ? "" : "s"}`;
          return el;
        }
        /** The switch's one line: how many lines failed, or that none did (AC-8). */
        narrowedSummary(outline2) {
          const el = document.createElement("div");
          el.className = "ts-outline-summary ts-outline-narrowed";
          el.textContent = outline2.lineCount === 0 ? "no failures" : `${outline2.lineCount} failing line${outline2.lineCount === 1 ? "" : "s"}`;
          return el;
        }
        rootPill(root, activeLine) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "ts-outline-pill ts-outline-root";
          button.dataset.tsLine = root.lineId;
          if (activeLine === root.lineId) button.classList.add("ts-outline-here");
          button.append(
            span("ts-outline-name", MAIN_LINE_NAME),
            span("ts-outline-cmd", `${root.start ?? "\u2014"} \u2192 ${root.end ?? "\u2014"}`),
            span("ts-outline-spacer", ""),
            span("ts-outline-turns", String(root.turns))
          );
          button.addEventListener("click", () => this.delegate.onSelectLine(root.lineId));
          return button;
        }
        forkPill(fork, index, open) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "ts-outline-pill ts-outline-fork";
          button.style.marginLeft = `${fork.depth * 16}px`;
          button.setAttribute("aria-expanded", String(open));
          button.title = forkTitle(fork);
          button.append(
            span("ts-outline-twisty", open ? "\u25BE" : "\u25B8"),
            span("ts-outline-cmd", forkHeadingText(fork)),
            span("ts-outline-spacer", ""),
            span("ts-outline-turns", linesText(fork.lines.length))
          );
          button.addEventListener("click", () => {
            if (this.expanded.has(index)) this.expanded.delete(index);
            else this.expanded.add(index);
            button.dispatchEvent(new CustomEvent("ts-outline-toggle", { bubbles: true }));
          });
          return button;
        }
        linePill(line, depth, activeLine) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "ts-outline-pill ts-outline-line";
          button.dataset.tsLine = line.lineId;
          button.style.marginLeft = `${depth * 16}px`;
          if (line.lineId === activeLine) button.classList.add("ts-outline-here");
          const top = document.createElement("span");
          top.className = "ts-outline-row";
          const name = span("ts-outline-cmd", line.name);
          if (line.nameKind === "shape") {
            name.classList.add("ts-outline-shape");
            name.title = "nothing in this line is rare among its siblings \u2014 this is its shape";
          }
          if (line.nameKind === "empty") name.classList.add("ts-outline-unasserted");
          top.append(name);
          const bottom = document.createElement("span");
          bottom.className = "ts-outline-row ts-outline-sub";
          if (line.destination !== void 0) {
            bottom.append(span("ts-outline-loc", line.destination));
          } else if (line.turns > 0) {
            const silent = span("ts-outline-loc ts-outline-unasserted", "no location asserted");
            silent.title = "this line never asserts where it ends";
            bottom.append(silent);
          }
          bottom.append(
            span("ts-outline-spacer", ""),
            span("ts-outline-turns", `${line.turns} turn${line.turns === 1 ? "" : "s"}`)
          );
          button.append(top, bottom);
          button.addEventListener("click", () => this.delegate.onSelectLine(line.lineId));
          return button;
        }
      };
      VERDICT_TITLE = {
        pass: "passed on the last run",
        fail: "failed on the last run",
        unreached: "the last run could not reach this line",
        stale: "edited since the last run \u2014 this result is unverified",
        none: ""
      };
      VERDICT_MARK = {
        pass: "\u2713",
        fail: "\u2717",
        unreached: "\u2013",
        stale: "?",
        none: ""
      };
    }
  });

  // tools/ide/web/testing-surface/src/boot-document.ts
  function admitBootDocument(files, engineSeed) {
    if (files === void 0) return { writeLocked: false };
    const read = assembleTree(files);
    if (read.status === "refused") return { writeLocked: true, notice: read.message };
    if (read.status !== "ok") return { writeLocked: false };
    if (read.document.seed !== engineSeed) {
      return {
        writeLocked: true,
        notice: `This tree is pinned at seed ${read.document.seed}, but the engine booted at seed ${engineSeed}. Nothing is recorded until the host boots at the tree's seed.`
      };
    }
    return { document: read.document, writeLocked: false };
  }
  var init_boot_document = __esm({
    "tools/ide/web/testing-surface/src/boot-document.ts"() {
      "use strict";
      init_tree_document();
    }
  });

  // tools/ide/web/testing-surface/src/feed-record.ts
  function isOpeningRecord(record) {
    return record.opening === true;
  }
  var init_feed_record = __esm({
    "tools/ide/web/testing-surface/src/feed-record.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/tabs.ts
  function cardsTabTitle(lineLabel) {
    return `Cards (${lineLabel})`;
  }
  function testsTabsOf(selected, lineLabel) {
    return [
      { id: "lines", title: LINES_TAB_TITLE, selected: selected === "lines" },
      { id: "cards", title: cardsTabTitle(lineLabel), selected: selected === "cards" }
    ];
  }
  function tabAfterLinePick() {
    return "cards";
  }
  var DEFAULT_TESTS_TAB, LINES_TAB_TITLE;
  var init_tabs = __esm({
    "tools/ide/web/testing-surface/src/tabs.ts"() {
      "use strict";
      DEFAULT_TESTS_TAB = "cards";
      LINES_TAB_TITLE = "Lines";
    }
  });

  // tools/ide/web/testing-surface/src/cards.ts
  function escapeHtml(text3) {
    return text3.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }
  function groupByRegion(ordinals, roomOf2, regionOf) {
    const HOLE = /* @__PURE__ */ Symbol("no room");
    const raw = ordinals.map((ordinal) => {
      const room = roomOf2(ordinal);
      return room === void 0 ? HOLE : regionOf(room);
    });
    let carry = raw.find(
      (entry) => entry !== HOLE
    );
    const assigned = raw.map((entry) => {
      if (entry !== HOLE) carry = entry;
      return carry;
    });
    const groups = [];
    for (let index = 0; index < ordinals.length; index += 1) {
      const region = assigned[index];
      const last = groups.at(-1);
      if (last !== void 0 && last.region === region) {
        last.ordinals.push(ordinals[index]);
      } else {
        groups.push({
          ...region !== void 0 ? { region, key: `${region}#${groups.length}` } : {},
          ordinals: [ordinals[index]]
        });
      }
    }
    return groups;
  }
  var CardsView;
  var init_cards = __esm({
    "tools/ide/web/testing-surface/src/cards.ts"() {
      "use strict";
      init_tabs();
      CardsView = class {
        constructor(model2, delegate) {
          this.model = model2;
          this.delegate = delegate;
        }
        cards = /* @__PURE__ */ new Map();
        /** One chip row per fork-point card, keyed by the card's bound ordinal. */
        branchRows = /* @__PURE__ */ new Map();
        /** One header row per region group on the path, keyed by group key. */
        regionRows = /* @__PURE__ */ new Map();
        host;
        session;
        notice = null;
        /** The tab the page shows: the lines outline or the cards (ADR-411 D3). */
        tab = DEFAULT_TESTS_TAB;
        /** The card whose controls show (finding C-7); undefined before any card. */
        selectedOrdinal;
        /** Whether the selection follows the play point: true until the author
         *  selects a card that is not the last, and again when they select the last. */
        selectionFollowsPlay = true;
        /**
         * Takes the page over once: hides the client's window (its prose pane
         * keeps receiving turns as staging), builds the two tabs — Lines, the
         * outline, and Cards, the active line's cards (ADR-411 D3) — and reparents
         * the client's input bar under the cards so play continues to work
         * untouched. The run is not drawn here: it is the report group's Test run
         * log (ADR-411 D4, `run-log.ts`).
         */
        ensureLayout() {
          if (document.getElementById("ts-root")) return;
          document.body.classList.add("ts-active");
          const root = document.createElement("div");
          root.id = "ts-root";
          root.innerHTML = `
      <div class="ts-tabs" id="ts-tabs" role="tablist"></div>
      <div class="ts-outline-col" id="ts-pane-lines" role="tabpanel">
        <div id="ts-outline"></div>
      </div>
      <div class="ts-left" id="ts-pane-cards" role="tabpanel">
        <div class="ts-busy" id="ts-busy" role="status" aria-live="polite" hidden>
          <span class="ts-spinner" aria-hidden="true"></span><span id="ts-busy-text"></span>
        </div>
        <div class="ts-position" id="ts-position" aria-label="where this line sits"></div>
        <div class="ts-session"><div id="ts-cards"></div></div>
        <div class="ts-input-row"></div>
      </div>`;
          document.body.appendChild(root);
          const inputBar = document.getElementById("input-area");
          if (inputBar) root.querySelector(".ts-input-row").appendChild(inputBar);
          this.host = document.getElementById("ts-cards");
          this.session = root.querySelector(".ts-session");
          this.renderTabs();
          this.installSelectionGesture();
          this.installFocusGuard();
        }
        /** The tab the page shows. */
        get selectedTab() {
          return this.tab;
        }
        /**
         * Shows one of the two tabs and hides the other's pane.
         *
         * @param tab the tab to show
         */
        showTab(tab) {
          this.tab = tab;
          this.renderTabs();
        }
        /**
         * Draws the tab strip from the tab model (`tabs.ts`) and shows the selected
         * tab's pane. The Cards tab's title names the active line, so this runs on
         * every render: a line's derived label moves as the author plays.
         */
        renderTabs() {
          const strip = document.getElementById("ts-tabs");
          if (!strip) return;
          strip.textContent = "";
          for (const tab of testsTabsOf(this.tab, this.model.labelOf(this.model.activeLine))) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `ts-tab${tab.selected ? " ts-tab-selected" : ""}`;
            button.id = `ts-tab-${tab.id}`;
            button.dataset.tsTab = tab.id;
            button.setAttribute("role", "tab");
            button.setAttribute("aria-selected", String(tab.selected));
            button.textContent = tab.title;
            button.addEventListener("click", () => this.showTab(tab.id));
            strip.appendChild(button);
            const pane = document.getElementById(`ts-pane-${tab.id}`);
            if (pane) pane.hidden = !tab.selected;
          }
        }
        /** A one-line notice above the cards (the refused-document message, AC-4).
         *  Pass undefined to clear. */
        setNotice(text3) {
          if (text3 === void 0) {
            this.notice?.remove();
            this.notice = null;
            return;
          }
          if (!this.notice) {
            this.notice = document.createElement("div");
            this.notice.className = "ts-notice";
            this.host.before(this.notice);
          }
          this.notice.textContent = text3;
        }
        /**
         * The client keeps a document-level click handler that refocuses its
         * command input on every click — which would yank focus out of the
         * surface's inline inputs (the Branch…/Not contains… prompts, the picker
         * filter) the instant they spawn or are clicked. The guard runs after the
         * whole click dispatch (capture + setTimeout) and gives focus back to the
         * surface field the click was for; a click anywhere else retires any open
         * inline prompt.
         */
        installFocusGuard() {
          document.addEventListener("click", (event) => {
            const target = event.target instanceof Element ? event.target : null;
            const container = target?.closest(".ts-actions, .ts-picker") ?? null;
            if (container) {
              const field = container.querySelector("input");
              if (field) setTimeout(() => field.focus(), 0);
            } else {
              this.retirePrompt();
            }
          }, true);
        }
        /** The one open inline action-row prompt, if any. */
        activePrompt = null;
        retirePrompt() {
          this.activePrompt?.remove();
          this.activePrompt = null;
        }
        /** Contains-by-selection (ADR-301's default gesture): select prose in a
         *  card and a floating Add contains button appears. */
        installSelectionGesture() {
          const button = document.createElement("button");
          button.id = "ts-add-contains";
          button.textContent = "Add contains";
          document.body.appendChild(button);
          let pending = null;
          document.addEventListener("selectionchange", () => {
            const selection = window.getSelection();
            const text3 = selection ? selection.toString().trim() : "";
            if (!text3 || !selection || selection.rangeCount === 0) {
              button.style.display = "none";
              pending = null;
              return;
            }
            const node = selection.anchorNode instanceof Element ? selection.anchorNode : selection.anchorNode?.parentElement;
            const prose = node?.closest?.(".ts-prose");
            const row = prose?.closest?.("[data-ts-ordinal]");
            const ordinal = row ? Number(row.getAttribute("data-ts-ordinal")) : NaN;
            if (!Number.isFinite(ordinal)) {
              button.style.display = "none";
              pending = null;
              return;
            }
            const rect = selection.getRangeAt(0).getBoundingClientRect();
            button.style.left = `${Math.max(8, rect.left)}px`;
            button.style.top = `${rect.bottom + 6}px`;
            button.style.display = "block";
            pending = { ordinal, text: text3 };
          });
          button.addEventListener("mousedown", (event) => {
            event.preventDefault();
            if (!pending) return;
            this.delegate.onAddContains(pending.ordinal, pending.text);
            window.getSelection()?.removeAllRanges();
            button.style.display = "none";
            pending = null;
          });
        }
        /** The prose staging pane the client renders into. */
        stagingPane() {
          return document.getElementById("text-content");
        }
        /**
         * Builds the opening card (ordinal 0) from the opening's record by MOVING
         * what the client staged for it out of the staging pane: everything staged
         * ahead of the first stamped element (the prologue), then every element
         * stamped with the record's ordinal (the banner and the first room; the 6f
         * anchor contract — the client stamps before it posts, so the elements are
         * there by delivery time). The record makes no card of its own: the opening
         * is one card, and the first look is part of it (ADR-404 decision 12).
         * Nothing is built while the model has no opening seated.
         *
         * @param recordOrdinal the feed ordinal of the record that seated the opening
         */
        addOpeningCard(recordOrdinal) {
          const staging = this.stagingPane();
          if (!staging || !this.model.hasOpening) return;
          const prose = [
            ...this.unstampedHead(staging),
            ...[...staging.children].filter((el) => el.getAttribute("data-turn") === String(recordOrdinal))
          ];
          const existing = this.cards.get(0);
          if (existing === void 0) {
            this.buildRow(0, false, prose);
            return;
          }
          const host = existing.row.querySelector(".ts-prose");
          for (const el of prose) host?.appendChild(el);
        }
        /**
         * Builds the card for a delivered turn by MOVING its `data-turn`-stamped
         * elements out of the staging pane (the 6f anchor contract). A turn that
         * finds the opening seated in the model and not yet on the board (a replay
         * that types the line's commands with its opening's record suppressed)
         * builds the opening card first, from whatever is staged ahead of the
         * first stamped element.
         */
        addTurnCard(ordinal, branch = false) {
          const staging = this.stagingPane();
          if (!staging) return;
          const stamped = [...staging.children].filter((el) => el.getAttribute("data-turn") === String(ordinal));
          if (!this.cards.has(0) && this.model.hasOpening) {
            this.buildRow(0, false, this.unstampedHead(staging));
          }
          this.buildRow(ordinal, branch, stamped);
        }
        /** What the client staged ahead of its first turn-stamped element. */
        unstampedHead(staging) {
          const head = [];
          for (const child of [...staging.children]) {
            if (child.hasAttribute("data-turn")) break;
            head.push(child);
          }
          return head;
        }
        buildRow(ordinal, branch, prose) {
          const row = document.createElement("div");
          row.className = "ts-turn";
          row.setAttribute("data-ts-ordinal", String(ordinal));
          const column = document.createElement("div");
          column.className = "ts-card-column";
          const block = document.createElement("div");
          block.className = "ts-block";
          const meta = document.createElement("div");
          meta.className = "ts-meta";
          meta.textContent = ordinal === 0 ? "opening" : `turn ${ordinal}${branch ? " \xB7 branch" : ""}`;
          const endState = document.createElement("span");
          endState.className = "ts-end-state";
          endState.style.display = "none";
          meta.appendChild(endState);
          const locks = document.createElement("span");
          locks.className = "ts-lock-marks";
          meta.appendChild(locks);
          if (this.model.cardAt(ordinal)?.type === "turn") {
            const cut = document.createElement("button");
            cut.className = "ts-card-delete";
            cut.textContent = "\u2715";
            cut.title = "Delete this turn and everything after it \u2014 branches too";
            cut.addEventListener("click", (event) => {
              event.stopPropagation();
              if (cut.classList.contains("ts-armed")) {
                this.delegate.onTailCut(ordinal);
              } else {
                cut.classList.add("ts-armed");
                cut.textContent = "delete?";
                setTimeout(() => {
                  cut.classList.remove("ts-armed");
                  cut.textContent = "\u2715";
                }, 2500);
              }
            });
            meta.appendChild(cut);
          }
          const proseHost = document.createElement("div");
          proseHost.className = "ts-prose";
          for (const el of prose) proseHost.appendChild(el);
          const asserts = document.createElement("div");
          asserts.className = "ts-asserts";
          asserts.style.display = "none";
          const character = document.createElement("div");
          character.className = "ts-character";
          character.style.display = "none";
          block.append(meta, proseHost, asserts, character);
          const actions = document.createElement("div");
          actions.className = "ts-actions";
          const assertLabel = document.createElement("span");
          assertLabel.className = "ts-actions-label";
          assertLabel.textContent = "assert";
          actions.appendChild(assertLabel);
          const promptText = (placeholder, commit) => {
            this.retirePrompt();
            const input = document.createElement("input");
            input.placeholder = placeholder;
            actions.appendChild(input);
            this.activePrompt = input;
            input.focus();
            input.addEventListener("keydown", (event) => {
              if (event.key === "Enter" && input.value.trim()) {
                commit(input.value.trim());
                this.retirePrompt();
              } else if (event.key === "Escape") {
                this.retirePrompt();
              }
            });
          };
          const notButton = document.createElement("button");
          notButton.textContent = "Not contains\u2026";
          notButton.title = "Text that must NOT appear in this turn";
          notButton.addEventListener("click", () => promptText(
            "text that must NOT appear\u2026",
            (text3) => this.delegate.onNotContains(ordinal, text3)
          ));
          actions.appendChild(notButton);
          let exactButton = null;
          if (ordinal > 0) {
            exactButton = document.createElement("button");
            exactButton.textContent = "Exact";
            exactButton.title = "This turn asserts its whole output \u2014 the literal block";
            exactButton.addEventListener("click", () => this.delegate.onToggleExact(ordinal));
            actions.appendChild(exactButton);
          }
          const stateButton = document.createElement("button");
          stateButton.textContent = "State\u2026";
          stateButton.title = ordinal === 0 ? "Assert something the world holds after the opening" : "Assert something the world holds after this turn";
          stateButton.addEventListener("click", () => this.delegate.onStatePicker(ordinal, stateButton));
          actions.appendChild(stateButton);
          const eventButton = document.createElement("button");
          eventButton.textContent = "Event\u2026";
          eventButton.title = ordinal === 0 ? "Assert an event the opening emitted" : "Assert an event this turn emitted";
          eventButton.addEventListener("click", () => this.delegate.onEventPicker(ordinal, eventButton));
          actions.appendChild(eventButton);
          let lockButton = null;
          if (this.model.cardAt(ordinal)?.type === "turn") {
            const lock = document.createElement("button");
            lock.textContent = "Lock\u2026";
            lock.title = "Lock a fact true after this turn as a claim, its necessary set proposed from this line";
            lock.addEventListener("click", () => this.delegate.onLock(ordinal, lock));
            lockButton = lock;
          }
          const channelButton = document.createElement("button");
          channelButton.textContent = "Channel\u2026";
          channelButton.title = ordinal === 0 ? "Assert on a channel the opening captured (prologue, banner, \u2026)" : "Assert on a channel this turn captured";
          channelButton.addEventListener("click", () => this.delegate.onChannelPicker(ordinal, channelButton));
          actions.appendChild(channelButton);
          const gap = document.createElement("span");
          gap.className = "ts-actions-gap";
          actions.appendChild(gap);
          const characterButton = document.createElement("button");
          characterButton.className = "ts-npc-toggle";
          characterButton.style.display = "none";
          characterButton.title = "Explain this turn's character-model activity \u2014 forces, lies, conscience, transitions, conversation scenes, and open-exchange responses";
          characterButton.addEventListener("click", () => {
            const card = this.cards.get(ordinal);
            if (!card) return;
            card.characterOpen = !card.characterOpen;
            this.renderCharacter(card, ordinal);
          });
          actions.appendChild(characterButton);
          if (lockButton !== null) actions.appendChild(lockButton);
          const branchButton = document.createElement("button");
          branchButton.textContent = "Branch\u2026";
          branchButton.title = ordinal === 0 ? "Try a different first command \u2014 what follows becomes a sibling branch" : "Try a different command from this point \u2014 what follows becomes a sibling branch";
          branchButton.style.display = "none";
          branchButton.addEventListener("click", () => promptText(
            "alternate command, e.g. east",
            (command) => this.delegate.onBranch(ordinal, command)
          ));
          actions.appendChild(branchButton);
          block.appendChild(actions);
          block.tabIndex = 0;
          block.addEventListener("click", (event) => {
            const target = event.target instanceof Element ? event.target : null;
            if (target?.closest("button, input, a, .ts-picker")) return;
            if ((window.getSelection()?.toString().trim() ?? "") !== "") return;
            this.selectCard(ordinal);
          });
          block.addEventListener("focusin", () => this.selectCard(ordinal));
          column.append(block);
          row.append(column);
          this.host.appendChild(row);
          this.cards.set(ordinal, {
            row,
            endState,
            locks,
            asserts,
            exactButton,
            branchButton,
            character,
            characterButton,
            characterOpen: false
          });
        }
        /** Re-fills one card's assertion list from the delegate's composed lines.
         *  Literal block lines (Exact's whole-turn text) render dimmed and are
         *  never deletable line-by-line — the exact tag deletes the block whole. */
        renderAssertions(card, ordinal) {
          const lines = this.delegate.assertionLines(ordinal);
          card.asserts.innerHTML = "";
          card.asserts.style.display = lines.length === 0 ? "none" : "";
          for (const line of lines) {
            const row = document.createElement("div");
            row.className = `ts-assert-line ts-assert-${line.kind}`;
            const text3 = document.createElement("span");
            text3.className = "ts-assert-text";
            text3.textContent = line.text;
            row.appendChild(text3);
            if (line.del) {
              const del = line.del;
              const remove = document.createElement("button");
              remove.className = "ts-assert-delete";
              remove.textContent = "\u2715";
              remove.title = "Delete this assertion";
              remove.addEventListener("click", () => this.delegate.onRemoveAssertion(del));
              row.appendChild(remove);
            }
            if (line.kind === "skip" && line.text === "[SKIP]" && this.delegate.characterExplain(ordinal).length > 0) {
              const hint = document.createElement("button");
              hint.className = "ts-skip-npc-hint";
              hint.textContent = "assert from the NPC panel \u2192";
              hint.title = "The auto-assertion policy had nothing to read this turn \u2014 assert one of the NPC panel's character events instead";
              hint.addEventListener("click", () => {
                card.characterOpen = true;
                this.renderCharacter(card, ordinal);
              });
              row.appendChild(hint);
            }
            card.asserts.appendChild(row);
          }
        }
        /**
         * Re-fills one card's NPC panel (ADR-318 D11). The toggle shows only when
         * the turn carried character rows; the panel body renders while open —
         * per-NPC groups, one line per model event, the raw payload folding out
         * on a line click. Rows never change after delivery, so rebuilding per
         * render stays cheap and keeps one repaint path.
         */
        renderCharacter(card, ordinal) {
          const groups = this.delegate.characterExplain(ordinal);
          const total = groups.reduce((n, group) => n + group.lines.length, 0);
          card.characterButton.style.display = total === 0 ? "none" : "";
          card.characterButton.textContent = `NPC \xD7${total}`;
          card.characterButton.classList.toggle("ts-active", card.characterOpen);
          const open = card.characterOpen && total > 0;
          card.character.style.display = open ? "" : "none";
          if (!open) return;
          card.character.innerHTML = "";
          for (const group of groups) {
            const head = document.createElement("div");
            head.className = "ts-character-npc";
            head.textContent = group.npcLabel;
            card.character.appendChild(head);
            for (const line of group.lines) {
              const row = document.createElement("div");
              row.className = `ts-character-line${line.tone === "warn" ? " ts-warn" : ""}`;
              const text3 = document.createElement("span");
              text3.className = "ts-character-text";
              text3.textContent = line.text;
              text3.title = "Click for the raw payload";
              let raw = null;
              text3.addEventListener("click", () => {
                if (raw) {
                  raw.remove();
                  raw = null;
                  return;
                }
                raw = document.createElement("div");
                raw.className = "ts-character-raw";
                raw.textContent = line.raw;
                row.after(raw);
              });
              row.appendChild(text3);
              if (line.fragments.length > 0) {
                const assert = document.createElement("button");
                assert.className = "ts-character-assert";
                assert.textContent = "assert";
                assert.title = `Assert this event \u2014 a channel claim on \`${line.claimChannel}\` the test run validates`;
                assert.addEventListener("click", (event) => {
                  event.stopPropagation();
                  this.delegate.onAssertCharacter(ordinal, line.fragments, line.claimChannel);
                });
                row.appendChild(assert);
              }
              card.character.appendChild(row);
            }
          }
        }
        /** Dead session (restart replay): every card, chip, and header row goes. */
        clear() {
          for (const { row } of this.cards.values()) row.remove();
          for (const row of this.branchRows.values()) row.remove();
          for (const row of this.regionRows.values()) row.remove();
          this.cards.clear();
          this.branchRows.clear();
          this.regionRows.clear();
        }
        /**
         * Makes `ordinal` the selected card (finding C-7): its row gains
         * `ts-card-selected`, which shows its controls, and every other row loses
         * it. An inline prompt open on another card retires. Selecting the last
         * visible card makes the selection follow the play point again.
         *
         * @param ordinal the card to select; a card not on the board is ignored
         */
        selectCard(ordinal) {
          if (!this.cards.has(ordinal)) return;
          if (this.selectedOrdinal !== ordinal) this.retirePrompt();
          this.selectedOrdinal = ordinal;
          const visible = this.model.visibleOrdinals();
          this.selectionFollowsPlay = visible.length === 0 || visible[visible.length - 1] === ordinal;
          for (const [each, card] of this.cards) card.row.classList.toggle("ts-card-selected", each === ordinal);
        }
        /** The selected card's ordinal, for the real-path tests and the host. */
        get selectedCard() {
          return this.selectedOrdinal;
        }
        /** The header row for one region group: collapse triangle + region name
         *  (just the name — David 2026-08-10). Click toggles collapse. */
        regionHeader(key, region, collapsed) {
          let header = this.regionRows.get(key);
          if (!header) {
            header = document.createElement("div");
            header.className = "ts-region-header";
            header.addEventListener("click", () => this.delegate.onToggleRegion(key));
            this.regionRows.set(key, header);
          }
          header.classList.toggle("ts-region-collapsed", collapsed);
          header.textContent = `${collapsed ? "\u25B8" : "\u25BE"} ${region}`;
          return header;
        }
        /**
         * Re-derives every card's visuals from the model: rows for ordinals that
         * left the model go; the active path orders and shows the rest (a card
         * past a fork shows only while the branch that played it is viewed); chip
         * rows render per fork point on the path; the run column folds.
         */
        render() {
          for (const [ordinal, card] of [...this.cards]) {
            if (this.model.cardAt(ordinal) === void 0) {
              card.row.remove();
              this.cards.delete(ordinal);
            }
          }
          const pathOrdinals = this.model.visibleOrdinals();
          const points = this.model.branchPointsOnPath();
          const groups = groupByRegion(
            pathOrdinals,
            (ordinal) => this.model.roomOf(ordinal),
            (room) => this.delegate.regionOf(room)
          );
          const liveKeys = new Set(groups.map((group) => group.key).filter(Boolean));
          for (const [key, header] of this.regionRows) {
            if (!liveKeys.has(key)) {
              header.remove();
              this.regionRows.delete(key);
            }
          }
          const collapsedOrdinals = /* @__PURE__ */ new Set();
          for (let index = 0; index < groups.length; index += 1) {
            const group = groups[index];
            const collapsed = group.key !== void 0 && index < groups.length - 1 && this.delegate.isRegionCollapsed(group.key);
            if (group.key !== void 0 && group.region !== void 0) {
              this.host.appendChild(this.regionHeader(group.key, group.region, collapsed));
            }
            for (const ordinal of group.ordinals) {
              if (collapsed) collapsedOrdinals.add(ordinal);
              const card = this.cards.get(ordinal);
              if (!card) continue;
              this.host.appendChild(card.row);
              const chipRow = this.branchRows.get(ordinal);
              if (chipRow && points.some((p) => p.ordinal === ordinal)) {
                this.host.appendChild(chipRow);
              }
            }
          }
          const visible = new Set(pathOrdinals);
          for (const [ordinal, card] of this.cards) {
            card.row.style.display = visible.has(ordinal) && !collapsedOrdinals.has(ordinal) ? "" : "none";
            if (card.branchButton) {
              card.branchButton.style.display = this.model.canBranch(ordinal) ? "" : "none";
            }
            const ending = this.model.cardAt(ordinal)?.ending;
            card.endState.textContent = ending !== void 0 ? `\xB7 END STATE \xB7 ${ending}` : "";
            card.endState.title = ending !== void 0 ? `The story ended here (${ending}) \u2014 no further command lands on this card, and nothing forks from it` : "";
            card.endState.style.display = ending !== void 0 ? "" : "none";
            const lockNames = this.model.cardAt(ordinal)?.locks ?? [];
            card.locks.textContent = "";
            for (const name of lockNames) {
              const mark = document.createElement("span");
              mark.className = "ts-lock-mark";
              mark.textContent = `\xB7 LOCK \xB7 ${name}`;
              mark.title = "This claim is locked here: the run checks it holds at this card";
              card.locks.appendChild(mark);
            }
            card.exactButton?.classList.toggle(
              "ts-active",
              this.model.claimsOf(ordinal)?.exact !== void 0
            );
            this.renderAssertions(card, ordinal);
            this.renderCharacter(card, ordinal);
          }
          const shown = pathOrdinals.filter((ordinal) => this.cards.has(ordinal) && !collapsedOrdinals.has(ordinal));
          const last = shown[shown.length - 1];
          if (last !== void 0 && (this.selectionFollowsPlay || this.selectedOrdinal === void 0 || !shown.includes(this.selectedOrdinal))) {
            this.selectCard(last);
          }
          this.renderBranchRows(points);
          this.renderTabs();
        }
        /**
         * One chip row per fork point on the active path (D5): the fork card's own
         * continuation first (the main chip), then each sibling branch in creation
         * order — "all continue from this card".
         */
        renderBranchRows(points) {
          const liveOrdinals = new Set(points.map((p) => p.ordinal));
          for (const [ordinal, row] of this.branchRows) {
            if (!liveOrdinals.has(ordinal)) {
              row.remove();
              this.branchRows.delete(ordinal);
            }
          }
          for (const point of points) {
            let row = this.branchRows.get(point.ordinal);
            if (!row) {
              row = document.createElement("div");
              row.className = "ts-turn ts-branch-point";
              row.innerHTML = '<div class="ts-card-column"><div class="ts-branch-row"></div></div>';
              const anchor = this.cards.get(point.ordinal)?.row.nextSibling ?? null;
              this.host.insertBefore(row, anchor);
              this.branchRows.set(point.ordinal, row);
            }
            this.renderChips(row, point);
          }
        }
        /** The line ids on the active path, root line first. */
        activeChain() {
          const chain = [];
          let cursor = this.model.activeLine;
          while (cursor !== void 0) {
            chain.unshift(cursor);
            cursor = this.model.lineParentOf(cursor);
          }
          return chain;
        }
        renderChips(row, point) {
          const container = row.querySelector(".ts-branch-row");
          container.innerHTML = "";
          const chain = this.activeChain();
          const selectedSibling = point.siblings.find((id) => chain.includes(id));
          const next = this.model.continuationCommandOf(point);
          const mainSpan = next === void 0 ? "ends here" : `&gt; ${escapeHtml(next)}`;
          const mainChip = document.createElement("div");
          mainChip.className = "ts-branch-chip" + (selectedSibling === void 0 ? " ts-chip-selected" : "");
          mainChip.innerHTML = `<div class="ts-meta">branch</div>
       <div class="ts-chip-title">${escapeHtml(this.model.labelOf(point.lineId))}</div>
       <div class="ts-chip-span">${mainSpan}</div>`;
          mainChip.addEventListener("click", () => this.delegate.onSelectLine(point.lineId));
          container.appendChild(mainChip);
          for (const sibling of point.siblings) {
            const pending = this.model.isPending(sibling);
            const firstCommand = this.model.ownCommandsOf(sibling)[0] ?? this.model.labelOf(sibling).split(" \xB7 ").at(-1) ?? "";
            const span2 = pending ? `&gt; ${escapeHtml(firstCommand)} \xB7 replay pending` : `&gt; ${escapeHtml(firstCommand)}`;
            const chip = document.createElement("div");
            chip.className = "ts-branch-chip" + (selectedSibling === sibling ? " ts-chip-selected" : "");
            chip.innerHTML = `<div class="ts-meta">branch</div>
         <div class="ts-chip-title">${escapeHtml(this.model.labelOf(sibling))}</div>
         <div class="ts-chip-span">${span2}</div>`;
            chip.addEventListener("click", () => this.delegate.onSelectLine(sibling));
            const remove = document.createElement("button");
            remove.className = "ts-chip-delete";
            remove.textContent = "\u2715";
            remove.title = "Delete this branch \u2014 its turns (and any branches forked from it) go too";
            remove.addEventListener("click", (event) => {
              event.stopPropagation();
              if (remove.classList.contains("ts-armed")) {
                this.delegate.onDeleteBranch(sibling);
              } else {
                remove.classList.add("ts-armed");
                remove.textContent = "delete?";
                setTimeout(() => {
                  remove.classList.remove("ts-armed");
                  remove.textContent = "\u2715";
                }, 2500);
              }
            });
            chip.appendChild(remove);
            container.appendChild(chip);
          }
          row.title = "all continue from this card";
        }
        scrollToLatest() {
          this.session.scrollTop = this.session.scrollHeight;
        }
        /**
         * Scroll the pane to the card with stable id `cardId` on the active path
         * (ADR-357 D9: the run-column click lands on the failing card). Returns
         * false when no card on the board carries the id — the caller falls back
         * to the line's top.
         */
        scrollToCard(cardId) {
          const ordinal = this.model.ordinalOfCardId(cardId);
          const target = ordinal !== void 0 ? this.cards.get(ordinal)?.row : void 0;
          if (!target) return false;
          for (const marked of this.session.querySelectorAll(".ts-card-landed")) {
            marked.classList.remove("ts-card-landed");
            delete marked.dataset.landedCard;
          }
          target.classList.add("ts-card-landed");
          target.dataset.landedCard = cardId;
          target.scrollIntoView({ block: "start" });
          return true;
        }
        /**
         * Scroll the pane to the top of line `lineId`: the main line's top is the
         * opening; a branch's top is its first own card. Where the line's first
         * card is not on the board, the pane goes to its top rather than nowhere.
         * (ADR-357 D8 step 2: where a run-column click lands when the wire named
         * no card.)
         */
        scrollToLineTop(lineId) {
          if (lineId === this.model.mainLine) {
            this.session.scrollTop = 0;
            return;
          }
          const first = this.model.visibleOrdinals().find((ordinal) => {
            const at = this.model.turnIndexOf(ordinal);
            return at !== void 0 && at.lineId === lineId && at.index === 0;
          });
          const target = first !== void 0 ? this.cards.get(first)?.row : void 0;
          if (target) target.scrollIntoView({ block: "start" });
          else this.session.scrollTop = 0;
        }
      };
    }
  });

  // tools/ide/web/testing-surface/src/character.ts
  function characterRowsOf(channelValues) {
    const rows = [];
    for (const value of channelValues?.["character"] ?? []) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry === null || typeof entry !== "object") continue;
        const row = entry;
        if (typeof row.kind !== "string") continue;
        rows.push({
          turn: typeof row.turn === "number" ? row.turn : 0,
          kind: row.kind,
          ...typeof row.npcId === "string" ? { npcId: row.npcId } : {},
          data: row.data && typeof row.data === "object" ? row.data : {}
        });
      }
    }
    return rows;
  }
  function arrow(data) {
    return typeof data.from === "string" && typeof data.to === "string" ? `${data.from} \u2192 ${data.to}` : "";
  }
  function pressureTail(data) {
    const transition = data.transition;
    const band = transition && typeof transition === "object" ? `${text(transition.from)} \u2192 ${text(transition.to)}` : text(data.band);
    return `${text(data.value)} (${band})`;
  }
  function frag(key, value) {
    return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? [`${JSON.stringify(key)}:${JSON.stringify(value)}`] : [];
  }
  function fragmentsOf(row) {
    return [
      ...frag("kind", row.kind),
      ...row.npcId !== void 0 ? frag("npcId", row.npcId) : [],
      ...(FRAGMENT_FIELDS[row.kind] ?? []).flatMap((field) => frag(field, row.data[field]))
    ];
  }
  function rawOf(row) {
    try {
      return JSON.stringify(row.data);
    } catch {
      return "{}";
    }
  }
  function lineOf2(row, who) {
    const describe = DESCRIBERS[row.kind];
    const tail = row.kind.replace(/^character\.author\.|^npc\.character\./, "");
    return {
      text: describe ? describe(row.data, who) : `${tail} ${rawOf(row)}`,
      tone: WARN_KINDS.has(row.kind) ? "warn" : "normal",
      raw: rawOf(row),
      fragments: fragmentsOf(row),
      claimChannel: "character"
    };
  }
  function explainGroups(rows, nameOf) {
    const who = (value) => {
      const id = text(value);
      return nameOf(id) ?? "the player";
    };
    const groups = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const key = row.npcId ?? "";
      let group = groups.get(key);
      if (!group) {
        const npcLabel = row.npcId === void 0 ? "story" : nameOf(row.npcId) ?? row.npcId;
        group = { npcLabel, lines: [] };
        groups.set(key, group);
      }
      group.lines.push(lineOf2(row, who));
    }
    return [...groups.values()];
  }
  var text, DESCRIBERS, WARN_KINDS, FRAGMENT_FIELDS;
  var init_character = __esm({
    "tools/ide/web/testing-surface/src/character.ts"() {
      "use strict";
      text = (value) => typeof value === "string" || typeof value === "number" ? String(value) : "?";
      DESCRIBERS = {
        "character.author.arbitration": (d) => {
          const readings = Array.isArray(d.readings) ? d.readings.map((r) => {
            const reading = r;
            return `${text(reading.force)} ${text(reading.intensity ?? reading.value)}`;
          }).join(", ") : "";
          const defeats = Array.isArray(d.defeats) && d.defeats.length > 0 ? ` \xB7 defeated: ${d.defeats.map((def) => text(def.feed)).join(", ")}` : "";
          const temperament = d.temperamentApplied ? ` \xB7 temperament: ${text(d.temperamentApplied)}` : "";
          return `arbitration (${text(d.site)} \xB7 ${text(d.topic)}) \u2014 ${text(d.winner)} wins, ${text(d.act)}` + (readings ? ` \xB7 forces: ${readings}` : "") + defeats + temperament;
        },
        "character.author.ledger_mint": (d, who) => `lie minted \u2014 claims ${text(d.factId)} is ${text(d.claimedValue)} (holds ${text(d.heldValue)}) to ${who(d.audience)}`,
        "character.author.pin_held": (d, who) => `pin held \u2014 maintains ${text(d.factId)} is ${text(d.claimedValue)} to ${who(d.audience)}`,
        "character.author.pin_released": (d, who) => `pin released \u2014 ${who(d.audience)} got the truth about ${text(d.factId)} (was claiming ${text(d.claimedValue)})`,
        "character.author.pressure_deposit": (d) => `conscience deposit (${text(d.feed)}) \u2014 ${pressureTail(d)}`,
        "character.author.pressure_drain": (d) => `conscience discharge${d.goalId !== void 0 ? ` (goal ${text(d.goalId)})` : ""} \u2014 ${pressureTail(d)}`,
        "character.author.paralysis_warning": (d) => {
          const principles = Array.isArray(d.principles) ? d.principles.map((p) => `"${text(p)}"`).join(" vs ") : "?";
          return `PARALYSIS on ${text(d.topic)} \u2014 colliding principles: ${principles}`;
        },
        "character.author.act_witnessed": (d, who) => {
          if (Array.isArray(d.acts)) {
            const acts = d.acts.map((a) => {
              const act = a;
              return `${who(act.actorId)} ${text(act.act)} (${text(act.topic)})`;
            }).join("; ");
            return `witnessed \u2014 ${acts}`;
          }
          return `witnessed \u2014 ${text(d.act)} (${text(d.topic)})`;
        },
        "npc.character.mood_changed": (d) => `mood ${arrow(d) || text(d.to)}`,
        "npc.character.threat_changed": (d) => `threat ${arrow(d) || text(d.to)}`,
        "npc.character.disposition_changed": (d, who) => `disposition${d.toward !== void 0 ? ` toward ${who(d.toward)}` : ""} ${arrow(d) || text(d.to)}`,
        "npc.character.fact_learned": (d) => `learned \u2014 ${text(d.topic ?? d.factId)}`,
        "npc.character.lucidity_shift": (d) => `lucidity ${arrow(d) || text(d.to)}`,
        "npc.character.lucidity_baseline_restored": () => "lucidity restored to baseline",
        "npc.character.hallucination_onset": () => "hallucination onset"
      };
      WARN_KINDS = /* @__PURE__ */ new Set(["character.author.paralysis_warning"]);
      FRAGMENT_FIELDS = {
        "character.author.arbitration": ["winner", "act", "topic"],
        "character.author.ledger_mint": ["factId", "claimedValue"],
        "character.author.pin_held": ["factId", "claimedValue"],
        "character.author.pin_released": ["factId"],
        "character.author.pressure_deposit": ["feed"],
        "character.author.pressure_drain": ["goalId"],
        "character.author.paralysis_warning": ["topic"],
        "character.author.act_witnessed": ["act", "topic"],
        "npc.character.mood_changed": ["to"],
        "npc.character.threat_changed": ["to"],
        "npc.character.disposition_changed": ["toward", "to"],
        "npc.character.fact_learned": ["topic", "factId"],
        "npc.character.lucidity_shift": ["to"]
      };
    }
  });

  // tools/ide/web/testing-surface/src/scene.ts
  function sceneRowsOf(channelValues) {
    const rows = [];
    for (const value of channelValues?.["scene"] ?? []) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry === null || typeof entry !== "object") continue;
        const row = entry;
        if (typeof row.kind !== "string") continue;
        rows.push({
          turn: typeof row.turn === "number" ? row.turn : 0,
          kind: row.kind,
          data: row.data && typeof row.data === "object" ? row.data : {}
        });
      }
    }
    return rows;
  }
  function frag2(key, value) {
    return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? [`${JSON.stringify(key)}:${JSON.stringify(value)}`] : [];
  }
  function rawOf2(data) {
    try {
      return JSON.stringify(data);
    } catch {
      return "{}";
    }
  }
  function lineOf3(row, who) {
    const describe = DESCRIBERS2[row.kind];
    const tail = row.kind.replace(/^character\.scene\.|^character\.exchange\./, "");
    return {
      text: describe ? describe(row.data, who) : `${tail} ${rawOf2(row.data)}`,
      tone: "normal",
      raw: rawOf2(row.data),
      fragments: [
        ...frag2("kind", row.kind),
        ...(FRAGMENT_FIELDS2[row.kind] ?? []).flatMap((field) => frag2(field, row.data[field]))
      ],
      claimChannel: "scene"
    };
  }
  function sceneExplainGroups(rows, nameOf) {
    const who = (value) => {
      const id = text2(value);
      return nameOf(id) ?? "the player";
    };
    const groups = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const key = typeof row.data.sceneId === "string" ? row.data.sceneId : "scene";
      let group = groups.get(key);
      if (!group) {
        group = { npcLabel: key, lines: [] };
        groups.set(key, group);
      }
      group.lines.push(lineOf3(row, who));
    }
    return [...groups.values()];
  }
  function responseText(response, who) {
    if (response.kind === "verbal") {
      const topic = response.topic;
      if (topic?.kind === "entity") return `say: ${who(topic.id)}`;
      const aliases = Array.isArray(topic?.aliases) && topic.aliases.length > 0 ? ` (${topic.aliases.map(text2).join(", ")})` : "";
      return `say: "${text2(topic?.primary)}"${aliases}`;
    }
    if (response.kind === "act") return `act: ${text2(response.actionId)}`;
    if (response.kind === "silence") return "silence";
    return `${text2(response.kind)} ${rawOf2(response)}`;
  }
  function responseFragments(exchangeId, response) {
    const topic = response.topic;
    return [
      ...frag2("exchangeId", exchangeId),
      ...frag2("kind", response.kind),
      ...response.kind === "verbal" && topic ? [...frag2("primary", topic.primary), ...frag2("id", topic.id)] : [],
      ...frag2("actionId", response.actionId)
    ];
  }
  function affordanceGroupsOf(channelValues, nameOf) {
    const who = (value) => {
      const id = text2(value);
      return nameOf(id) ?? "the player";
    };
    const groups = [];
    for (const value of channelValues?.["exchange-affordances"] ?? []) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry === null || typeof entry !== "object") continue;
        const advertised = entry;
        if (typeof advertised.exchangeId !== "string" || !Array.isArray(advertised.responses)) continue;
        const lines = [];
        for (const raw of advertised.responses) {
          if (raw === null || typeof raw !== "object") continue;
          const response = raw;
          lines.push({
            text: responseText(response, who),
            tone: "normal",
            raw: rawOf2(response),
            fragments: responseFragments(advertised.exchangeId, response),
            claimChannel: "exchange-affordances"
          });
        }
        groups.push({ npcLabel: `responses \u2014 ${advertised.exchangeId}`, lines });
      }
    }
    return groups;
  }
  function threadAffordanceGroupsOf(channelValues, nameOf) {
    const who = (value) => {
      const id = text2(value);
      return nameOf(id) ?? "the player";
    };
    const groups = [];
    for (const value of channelValues?.["thread-affordances"] ?? []) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry === null || typeof entry !== "object") continue;
        const advertised = entry;
        if (typeof advertised.threadKey !== "string") continue;
        const owner = who(advertised.ownerId);
        const cursor = text2(advertised.beatCursor);
        const line = {
          text: advertised.continuable === true ? `${owner} has more to say \u2014 beat ${cursor} served, next ready` : `${owner} holds \u2014 beat ${cursor} served, next beat waits on its gate`,
          tone: "normal",
          raw: rawOf2(advertised),
          fragments: [
            ...frag2("threadKey", advertised.threadKey),
            ...frag2("continuable", advertised.continuable)
          ],
          claimChannel: "thread-affordances"
        };
        groups.push({ npcLabel: `thread \u2014 ${advertised.threadKey}`, lines: [line] });
      }
    }
    return groups;
  }
  var text2, DESCRIBERS2, FRAGMENT_FIELDS2;
  var init_scene = __esm({
    "tools/ide/web/testing-surface/src/scene.ts"() {
      "use strict";
      text2 = (value) => typeof value === "string" || typeof value === "number" ? String(value) : "?";
      DESCRIBERS2 = {
        "character.scene.scene-opened": (d, who) => {
          const parties = Array.isArray(d.participantIds) ? d.participantIds.map(who).join(", ") : "?";
          const opened = d.openedBy;
          const how = opened && typeof opened === "object" ? opened.kind === "witnessed-event" ? `on ${text2(opened.eventId)}` : `${text2(opened.kind)} by ${who(opened.openerId)}` : "";
          return `scene opened \u2014 ${parties}${how ? ` (${how})` : ""}`;
        },
        "character.scene.scene-closed": (d) => `scene closed \u2014 ${text2(d.boundary)} boundary`,
        "character.scene.utterance": (d, who) => {
          const to = d.addresseeId !== void 0 ? ` to ${who(d.addresseeId)}` : "";
          const beats = Array.isArray(d.beats) && d.beats.length > 0 ? ` \xB7 beats: ${d.beats.map(text2).join(", ")}` : "";
          return `${who(d.speakerId)} speaks${to} \u2014 ${text2(d.messageId)}${beats}`;
        },
        "character.scene.floor-change": (d, who) => d.holderId === null ? "floor open" : `floor to ${who(d.holderId)}`,
        "character.scene.interruption": (d, who) => `${who(d.interrupterId)} interrupts \u2014 scene ${text2(d.outcome)}`,
        "character.scene.rendered-silence": (d, who) => {
          const beats = Array.isArray(d.beats) && d.beats.length > 0 ? ` \xB7 beats: ${d.beats.map(text2).join(", ")}` : "";
          return `${who(d.speakerId)} says nothing${beats}`;
        },
        "character.scene.intrusion_blocked": (d, who) => `${who(d.intruderId)} intrudes \u2014 the scene holds`,
        "character.scene.exit_refused": (d, who) => `${who(d.leaverId)} cannot leave \u2014 no traversable exit`,
        "character.exchange.opened": (d) => `exchange opened \u2014 ${text2(d.exchangeId)} (${text2(d.word)})`,
        // Conversation-thread lifecycle (ADR-320 D14, Phase 10.6).
        "character.scene.thread-opened": (d, who) => `thread opened \u2014 ${text2(d.threadKey)} (${who(d.ownerId)})`,
        "character.scene.thread-beat": (d, who) => `${who(d.ownerId)} carries ${text2(d.threadKey)} \u2014 beat ${text2(d.beatIndex)}`,
        "character.scene.thread-parked": (d) => `thread parked \u2014 ${text2(d.threadKey)} at beat ${text2(d.beatCursor)}`,
        "character.scene.thread-resumed": (d) => `thread resumed \u2014 ${text2(d.threadKey)} at beat ${text2(d.beatCursor)}`,
        "character.scene.thread-concluded": (d, who) => `thread concluded \u2014 ${text2(d.threadKey)} (${who(d.ownerId)})`
      };
      FRAGMENT_FIELDS2 = {
        "character.scene.scene-closed": ["boundary"],
        "character.scene.utterance": ["speakerId", "messageId"],
        "character.scene.floor-change": ["holderId"],
        "character.scene.interruption": ["interrupterId", "outcome"],
        "character.scene.rendered-silence": ["speakerId"],
        "character.scene.intrusion_blocked": ["intruderId"],
        "character.scene.exit_refused": ["leaverId"],
        "character.exchange.opened": ["exchangeId", "word"],
        "character.scene.thread-opened": ["threadKey"],
        "character.scene.thread-beat": ["threadKey", "beatIndex"],
        "character.scene.thread-parked": ["threadKey", "beatCursor"],
        "character.scene.thread-resumed": ["threadKey", "beatCursor"],
        "character.scene.thread-concluded": ["threadKey"]
      };
    }
  });

  // tools/ide/web/testing-surface/src/compose.ts
  function channelLineText(claim) {
    if (claim.is !== void 0) return `channel ${claim.id} is ${quoted(claim.is)}`;
    const fragments = (claim.contains ?? []).map(quoted).join(", ");
    return `channel ${claim.id} contains ${fragments}`;
  }
  function openingDefaultClaims(policy2, bootCaptures2) {
    return synthesizeOpeningAssertions(policy2, bootCaptures2).map((assertion) => {
      const id = (assertion.channelPath?.length ?? 0) > 0 ? `${assertion.channelId}.${assertion.channelPath.join(".")}` : assertion.channelId;
      return assertion.type === "channel-contains" ? { id, contains: [assertion.value] } : { id, is: String(assertion.channelExpected) };
    });
  }
  function openingAssertionsOf(defaults, look) {
    const contains = [
      ...look?.contains ?? [],
      ...(look?.exact ?? []).map((line) => line.trim()).filter((line) => line.length > 0)
    ];
    const channels = [...defaults, ...look?.channels ?? []];
    const assertions = {
      ...contains.length > 0 ? { contains } : {},
      ...(look?.notContains?.length ?? 0) > 0 ? { notContains: [...look.notContains] } : {},
      ...(look?.states?.length ?? 0) > 0 ? { states: [...look.states] } : {},
      ...(look?.events?.length ?? 0) > 0 ? { events: [...look.events] } : {},
      ...channels.length > 0 ? { channels } : {}
    };
    return Object.keys(assertions).length > 0 ? assertions : void 0;
  }
  function recordedTurnAssertions(policy2, source) {
    if (policy2 === void 0 || source === void 0) return {};
    const synthesized = synthesizePolicyAssertions(policy2, source.output, source.channelValues);
    const assertions = {};
    for (const assertion of synthesized) {
      if (assertion.type === "skip") return { skip: true };
      if (assertion.type === "ok" && assertion.block !== void 0) {
        assertions.exact = [...assertion.block];
      } else if (assertion.type === "ok-contains" && assertion.value !== void 0) {
        (assertions.contains ??= []).push(assertion.value);
      } else if (assertion.type === "ok-contains" && assertion.block !== void 0) {
        (assertions.contains ??= []).push(...assertion.block);
      }
    }
    return Object.keys(assertions).length > 0 ? { assertions } : {};
  }
  function nonProseLines(ordinal, claims) {
    const lines = [];
    (claims.states ?? []).forEach(
      (expression, index) => lines.push({
        text: `state ${expression}`,
        kind: "assertion",
        del: { kind: "state", ordinal, index }
      })
    );
    (claims.events ?? []).forEach(
      (type, index) => lines.push({
        text: `event ${type}`,
        kind: "assertion",
        del: { kind: "event", ordinal, index }
      })
    );
    (claims.channels ?? []).forEach(
      (claim, index) => lines.push({
        text: channelLineText(claim),
        kind: "assertion",
        del: { kind: "channel", ordinal, index }
      })
    );
    return lines;
  }
  function cardAssertionLines(options, ordinal) {
    const { model: model2 } = options;
    const card = model2.cardAt(ordinal);
    if (card === void 0) return [];
    if (model2.claimsNothing(ordinal)) return [{ text: "[SKIP]", kind: "skip" }];
    const claims = card.assertions;
    if (claims === void 0) return [{ text: "no assertions", kind: "skip" }];
    const lines = [];
    if (claims.exact !== void 0) {
      lines.push({
        text: `exact output (${claims.exact.length} lines)`,
        kind: "assertion",
        del: { kind: "exact", ordinal }
      });
      lines.push(...claims.exact.map((text3) => ({ text: text3, kind: "block" })));
      lines.push(...nonProseLines(ordinal, claims));
      return lines;
    }
    (claims.contains ?? []).forEach(
      (value, index) => lines.push({
        text: `contains ${quoted(value)}`,
        kind: "assertion",
        del: { kind: "contains", ordinal, index }
      })
    );
    (claims.notContains ?? []).forEach(
      (value, index) => lines.push({
        text: `not contains ${quoted(value)}`,
        kind: "assertion",
        del: { kind: "notContains", ordinal, index }
      })
    );
    lines.push(...nonProseLines(ordinal, claims));
    if (lines.length === 0) return [{ text: "no assertions", kind: "skip" }];
    return lines;
  }
  var quoted;
  var init_compose = __esm({
    "tools/ide/web/testing-surface/src/compose.ts"() {
      "use strict";
      init_auto_assertion();
      quoted = (text3) => `"${text3}"`;
    }
  });

  // tools/ide/web/testing-surface/src/model.ts
  function cloneAssertions(assertions) {
    if (assertions === void 0) return void 0;
    const copy = {};
    if (assertions.contains) copy.contains = [...assertions.contains];
    if (assertions.notContains) copy.notContains = [...assertions.notContains];
    if (assertions.exact) copy.exact = [...assertions.exact];
    if (assertions.states) copy.states = [...assertions.states];
    if (assertions.events) copy.events = [...assertions.events];
    if (assertions.channels) copy.channels = assertions.channels.map((c) => ({ ...c }));
    return copy;
  }
  var TreeSessionModel;
  var init_model = __esm({
    "tools/ide/web/testing-surface/src/model.ts"() {
      "use strict";
      init_tree_document();
      TreeSessionModel = class {
        /**
         * @param story the story id a fresh tree is recorded for.
         * @param seed the pinned seed a fresh tree replays at.
         * @param generateId the segment and card id source — `createSegmentId`
         *   unless a test injects a deterministic one.
         */
        constructor(story, seed2, generateId = () => createSegmentId()) {
          this.generateId = generateId;
          this.doc = emptyTreeDocument(story, seed2, generateId());
          this.active = this.doc.id;
          this.lineCards.set(this.doc.id, this.doc.cards);
          this.bindCursor.set(this.doc.id, 0);
        }
        /** The truth: the live document this session reads and writes. */
        doc;
        // ── session-only indexes (never persisted) ─────────────────────────────
        cardByOrdinal = /* @__PURE__ */ new Map();
        ordinalByCard = /* @__PURE__ */ new Map();
        roomByOrdinal = /* @__PURE__ */ new Map();
        /** Line id → the cards array it owns (the main line → `doc.cards`). */
        lineCards = /* @__PURE__ */ new Map();
        /** Branch line id → where it forks from. Absent for the main line. */
        lineMeta = /* @__PURE__ */ new Map();
        /** A just-forked line's typed command, until its replayed turn lands. */
        pending = /* @__PURE__ */ new Map();
        /** Restore-by-replay: the next unbound card index per line. */
        bindCursor = /* @__PURE__ */ new Map();
        active;
        /** The live document — read-only by convention; mutate through the model. */
        get document() {
          return this.doc;
        }
        /** The main line's id: the document's root segment id (ADR-355 D5). */
        get mainLine() {
          return this.doc.id;
        }
        /**
         * The tree's at-rest files (ADR-355): the manifest and one canonical file
         * per segment, through the shared segmenter. Mints any id a mutation left
         * missing first — a new card's id, a fork's continuation — IN the model,
         * so the next call yields the same names and bytes for what did not change.
         */
        files() {
          ensureSegmentIds(this.doc, this.generateId);
          return segmentTree(this.doc);
        }
        /**
         * Adopt an assembled tree as this session's tree (reopen). Every line's
         * bind cursor starts at 0 — the restore driver replays the tree's own
         * commands and delivered turns bind to the existing cards. Ids are the
         * reader's: `assembleTree` refuses a tree with duplicate ids, so none is
         * reassigned here.
         */
        load(document2) {
          this.doc = document2;
          this.cardByOrdinal.clear();
          this.ordinalByCard.clear();
          this.roomByOrdinal.clear();
          this.lineCards.clear();
          this.lineMeta.clear();
          this.pending.clear();
          this.bindCursor.clear();
          this.active = this.doc.id;
          this.rebuildLineRegistry();
        }
        /** A segment id no segment or card in the tree uses (one namespace, D5/D7). */
        freshId() {
          const taken = /* @__PURE__ */ new Set([this.doc.id]);
          const walk2 = (cards2) => {
            for (const card of cards2) {
              if (card.id !== void 0) taken.add(card.id);
              if (card.continuation !== void 0) taken.add(card.continuation);
              for (const branch of card.branches ?? []) {
                taken.add(branch.id);
                walk2(branch.cards);
              }
            }
          };
          walk2(this.doc.cards);
          for (; ; ) {
            const id = this.generateId();
            if (!taken.has(id)) return id;
          }
        }
        /**
         * Re-derive the line registry from the document: every branch's cards
         * array registered under its id, each line's bind cursor at its first
         * UNBOUND card (bindings are card-keyed and survive structural edits).
         * Lines that left the document lose their pending marks; a dead active
         * line falls back to the main line.
         */
        rebuildLineRegistry() {
          this.lineCards.clear();
          this.lineMeta.clear();
          this.bindCursor.clear();
          const cursorOf = (cards2) => {
            let index = 0;
            while (index < cards2.length && this.ordinalByCard.has(cards2[index])) index += 1;
            return index;
          };
          this.lineCards.set(this.doc.id, this.doc.cards);
          this.bindCursor.set(this.doc.id, cursorOf(this.doc.cards));
          const register = (cards2, lineId) => {
            for (const card of cards2) {
              for (const branch of card.branches ?? []) {
                this.lineCards.set(branch.id, branch.cards);
                this.lineMeta.set(branch.id, { parentLine: lineId, forkCard: card, branch });
                this.bindCursor.set(branch.id, cursorOf(branch.cards));
                register(branch.cards, branch.id);
              }
            }
          };
          register(this.doc.cards, this.doc.id);
          for (const id of [...this.pending.keys()]) {
            if (!this.lineCards.has(id)) this.pending.delete(id);
          }
          if (!this.lineCards.has(this.active)) this.active = this.doc.id;
        }
        /** Start over with a fresh empty tree (the degrade target, AC-4). */
        reset(story, seed2) {
          this.load(emptyTreeDocument(story, seed2, this.generateId()));
        }
        /**
         * Unbind every card and rewind every line's cursor — the whole-path replay
         * that re-derives the board after a structural repair or an author restart
         * (D4: the session IS a replay of the tree).
         */
        beginRebindAll() {
          this.cardByOrdinal.clear();
          this.ordinalByCard.clear();
          for (const id of this.lineCards.keys()) this.bindCursor.set(id, 0);
        }
        /**
         * Unbind ONE line's own cards and rewind its cursor — a re-visit of a line
         * already on the board types the line's commands live again, and those
         * turns must rebind to its cards rather than append a second copy of them
         * (GH #541). The lines above it keep their bindings: their cards replay
         * suppressed and are never redelivered. Unknown line: nothing happens.
         */
        beginRebind(lineId) {
          const cards2 = this.lineCards.get(lineId);
          if (cards2 === void 0) return;
          for (const card of cards2) {
            const ordinal = this.ordinalByCard.get(card);
            if (ordinal === void 0) continue;
            this.ordinalByCard.delete(card);
            this.cardByOrdinal.delete(ordinal);
          }
          this.bindCursor.set(lineId, 0);
        }
        /** True once the opening card is bound (ordinal 0 is on the board). */
        get hasOpening() {
          return this.cardByOrdinal.has(0);
        }
        /** Every line id, main first, then branches in registration order. */
        lineIds() {
          return [...this.lineCards.keys()];
        }
        get activeLine() {
          return this.active;
        }
        activateLine(id) {
          if (!this.lineCards.has(id)) return false;
          this.active = id;
          return true;
        }
        /** The line a branch forks from, or undefined for the main line. */
        lineParentOf(id) {
          return this.lineMeta.get(id)?.parentLine;
        }
        cardAt(ordinal) {
          return this.cardByOrdinal.get(ordinal);
        }
        ordinalOf(card) {
          return this.ordinalByCard.get(card);
        }
        /**
         * The ordinal of the card with stable id `cardId` on the ACTIVE path, or
         * undefined when no visible card carries it (the card was deleted, or sits
         * on a line that is not in view). What a failure visit lands on once its
         * line is active (ADR-357 D9).
         */
        ordinalOfCardId(cardId) {
          for (const ordinal of this.visibleOrdinals()) {
            if (this.cardByOrdinal.get(ordinal)?.id === cardId) return ordinal;
          }
          return void 0;
        }
        /**
         * The line that OWNS a card — the segment whose `cards` hold it — or
         * undefined when no line does. A lock is taken on the owning line, which
         * may be an ancestor of the active one (ADR-367 D7).
         */
        lineOfCard(cardId) {
          for (const [lineId, cards2] of this.lineCards) {
            if (cards2.some((card) => card.id === cardId)) return lineId;
          }
          return void 0;
        }
        /**
         * Lock a claim's name on a card (ADR-367 D5), through the same function
         * `sharpee claim` locks with (D7). Returns true when the document
         * changed; false when the card already carried the name.
         */
        lockOnCard(cardId, name) {
          return lockOnCard(this.doc, cardId, name);
        }
        /**
         * Rename a phrase in the tree's `emitted` claims (ADR-415 D6), through the
         * function that sits beside the tree's writer. Every card stays the object
         * it was, so the cards on screen stay bound; only the `states` of the cards
         * that changed are replaced.
         *
         * @param from the phrase's name before the rename
         * @param to the phrase's name after it
         * @param things the things that have their own text under the name
         * @param cards when given, only cards with these ids are rewritten
         * @returns the ids of the cards whose claims changed, in tree order
         * @throws when `from` or `to` is not one word
         */
        renameEmitted(from, to, things, cards2) {
          ensureSegmentIds(this.doc, this.generateId);
          const renamed = renameEmittedClaims(this.doc, from, to, things, cards2);
          if (renamed.cards.length === 0) return [];
          const changed = new Set(renamed.cards);
          const states = /* @__PURE__ */ new Map();
          const collect = (line) => {
            for (const card of line) {
              if (card.id !== void 0 && changed.has(card.id)) states.set(card.id, card.assertions?.states ?? []);
              for (const branch of card.branches ?? []) collect(branch.cards);
            }
          };
          collect(renamed.document.cards);
          const write = (line) => {
            for (const card of line) {
              const next = card.id === void 0 ? void 0 : states.get(card.id);
              if (next !== void 0) card.assertions = { ...card.assertions, states: next };
              for (const branch of card.branches ?? []) write(branch.cards);
            }
          };
          write(this.doc.cards);
          return renamed.cards;
        }
        /** Name the claims fragment in the manifest (ADR-365 D7's field), when a lock created it. */
        setClaimsFile(file) {
          this.doc.claims = file;
        }
        roomOf(ordinal) {
          return this.roomByOrdinal.get(ordinal);
        }
        /**
         * Folds one delivered record into the ACTIVE line. A typed turn binds to
         * the line's next unbound card when one exists (restore/repair replay),
         * else appends a new card (always recording, D3). The opening's record
         * (`delivery.boot`) seats the main line's opening card, bound as ordinal 0,
         * and is done: it types nothing, so it binds no turn card and appends
         * none, and on a line other than the main line it changes nothing. A typed
         * turn that finds the main line's opening unseated seats it on the way. A
         * branch line's first landed turn clears its pending command.
         */
        addTurn(delivery) {
          const cards2 = this.lineCards.get(this.active);
          if (cards2 === void 0) return;
          if (delivery.room !== void 0) this.roomByOrdinal.set(delivery.boot ? 0 : delivery.ordinal, delivery.room);
          if (delivery.boot && this.active !== this.doc.id) return;
          if (!delivery.boot) this.pending.delete(this.active);
          const bind = (card2, ordinal) => {
            this.cardByOrdinal.set(ordinal, card2);
            this.ordinalByCard.set(card2, ordinal);
          };
          let cursor = this.bindCursor.get(this.active) ?? cards2.length;
          if (this.active === this.doc.id && !this.hasOpening) {
            if (cursor < cards2.length && cards2[cursor].type === "opening") {
              const openingCard = cards2[cursor];
              const openingIsClaimless = openingCard.assertions === void 0 || Object.keys(openingCard.assertions).length === 0;
              if (openingIsClaimless && openingCard.skip !== true) {
                const claims = cloneAssertions(delivery.openingAssertions);
                if (claims !== void 0) openingCard.assertions = claims;
              }
              bind(openingCard, 0);
              cursor += 1;
            } else if (cursor >= cards2.length) {
              const openingClaims = cloneAssertions(delivery.openingAssertions);
              const opening = {
                type: "opening",
                ...openingClaims !== void 0 ? { assertions: openingClaims } : {}
              };
              cards2.push(opening);
              bind(opening, 0);
              cursor = cards2.length;
            }
            this.bindCursor.set(this.active, cursor);
          }
          if (delivery.boot) return;
          if (cursor < cards2.length) {
            const bound = cards2[cursor];
            if (bound.assertions === void 0 && bound.skip !== true) {
              const recorded2 = cloneAssertions(delivery.assertions);
              if (recorded2 !== void 0) bound.assertions = recorded2;
              else if (delivery.skip === true) bound.skip = true;
            }
            if (bound.ending === void 0 && delivery.ending !== void 0 && bound.type === "turn") {
              bound.ending = delivery.ending;
            }
            bind(bound, delivery.ordinal);
            this.bindCursor.set(this.active, cursor + 1);
            return;
          }
          const recorded = cloneAssertions(delivery.assertions);
          const card = { type: "turn", command: delivery.command };
          if (recorded !== void 0) card.assertions = recorded;
          if (delivery.skip === true) card.skip = true;
          if (delivery.ending !== void 0) card.ending = delivery.ending;
          cards2.push(card);
          bind(card, delivery.ordinal);
          this.bindCursor.set(this.active, cards2.length);
        }
        // ── the active path (visibility, replay scripts, labels) ───────────────
        /** The branch chain root → … → `id`. Each hop carries the fork card IN
         *  ITS PARENT'S cards where the hop's line forks — so `chain[hop + 1]`'s
         *  fork card is where hop `hop`'s cards cut. */
        chainOf(id) {
          const chain = [];
          let lineId = id;
          for (; ; ) {
            const meta = this.lineMeta.get(lineId);
            chain.unshift({ lineId, ...meta !== void 0 ? { forkCard: meta.forkCard } : {} });
            if (meta === void 0) break;
            lineId = meta.parentLine;
          }
          return chain;
        }
        /**
         * The cards visible when `id` is the viewed line, in play order: each
         * ancestor line contributes its cards up to AND INCLUDING the fork card
         * the path leaves it at; the line itself contributes all its cards.
         */
        pathCardsOf(id) {
          const chain = this.chainOf(id);
          if (this.lineCards.get(id) === void 0) return [];
          const path = [];
          for (let hop = 0; hop < chain.length; hop += 1) {
            const cards2 = this.lineCards.get(chain[hop].lineId) ?? [];
            const cutCard = chain[hop + 1]?.forkCard;
            for (const card of cards2) {
              path.push(card);
              if (cutCard !== void 0 && card === cutCard) break;
            }
          }
          return path;
        }
        /** The commands that replay `id`'s full path live from a fresh boot —
         *  the opening card excluded (a fresh boot runs its own opening). */
        pathCommands(cards2) {
          return cards2.filter((card) => card.type === "turn").map((card) => card.command).filter((command) => command !== void 0);
        }
        /** The replay prefix of line `id`: every typed command from the root
         *  through its fork card. Empty for the main line. */
        prefixCommandsOf(id) {
          const meta = this.lineMeta.get(id);
          if (meta === void 0) return [];
          const parentPath = this.pathCardsOf(meta.parentLine);
          const forkIndex = parentPath.indexOf(meta.forkCard);
          return this.pathCommands(forkIndex < 0 ? parentPath : parentPath.slice(0, forkIndex + 1));
        }
        /** The line's own typed commands, in card order. */
        ownCommandsOf(id) {
          return this.pathCommands(this.lineCards.get(id) ?? []);
        }
        /** All typed commands on the line's full path (prefix + own). */
        fullPathCommandsOf(id) {
          return this.pathCommands(this.pathCardsOf(id));
        }
        /**
         * Every typed command on the line's full path with its OWNING line and
         * turn index — replay steps with stable keys for session ephemera (a
         * recorded dialog outcome re-applies wherever its command replays).
         */
        pathStepsOf(id) {
          const chain = this.chainOf(id);
          const steps = [];
          for (let hop = 0; hop < chain.length; hop += 1) {
            const lineId = chain[hop].lineId;
            const cards2 = this.lineCards.get(lineId) ?? [];
            const cutCard = chain[hop + 1]?.forkCard;
            let index = 0;
            for (const card of cards2) {
              if (card.type === "turn" && card.command !== void 0) {
                steps.push({ command: card.command, lineId, index });
                index += 1;
              }
              if (cutCard !== void 0 && card === cutCard) break;
            }
          }
          return steps;
        }
        /** Whether the card bound to `ordinal` shows under the active line. */
        isTurnVisible(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0) return false;
          return this.pathCardsOf(this.active).includes(card);
        }
        /** The active path's bound ordinals, in play order — the render order. */
        visibleOrdinals() {
          const ordinals = [];
          for (const card of this.pathCardsOf(this.active)) {
            const ordinal = this.ordinalByCard.get(card);
            if (ordinal !== void 0) ordinals.push(ordinal);
          }
          return ordinals;
        }
        // ── derived labels (D2/Q-8 — shared formatting, never persisted) ───────
        /**
         * The line's derived name — branch-tester's `lineNamesOf`, read off the
         * document alone, so the outline, the header, the chips, the run column
         * and every CLI report call the line the same thing (finding C-1). A
         * branch forked a moment ago has no turn yet, so until its replay lands
         * it is named by the command it was forked with.
         *
         * @param id the line's id
         * @returns the name; the main line is always "main line"
         */
        labelOf(id) {
          const pending = this.pending.get(id);
          const hasTurn = (this.lineCards.get(id) ?? []).some((card) => card.type === "turn");
          if (pending !== void 0 && !hasTurn) return pending;
          return lineNameOf(this.doc, id);
        }
        /** Lines with no landed turn yet (just forked — chip shows, run row dashes). */
        isPending(id) {
          return this.pending.has(id) && (this.lineCards.get(id) ?? []).length === 0;
        }
        /** The bound card's position among its line's TURN cards — the stable key
         *  session ephemera (dialog outcomes) use; ordinals do not survive
         *  restore-by-replay, positions do. */
        turnIndexOf(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0 || card.type !== "turn") return void 0;
          for (const [lineId, cards2] of this.lineCards) {
            const turns2 = cards2.filter((c) => c.type === "turn");
            const index = turns2.indexOf(card);
            if (index >= 0) return { lineId, index };
          }
          return void 0;
        }
        // ── branching (D5 — mechanically unchanged, recorded as structure) ─────
        /** Every fork point the active path descends through, in path order. */
        branchPointsOnPath() {
          const points = [];
          const chain = this.chainOf(this.active);
          for (let hop = 0; hop < chain.length; hop += 1) {
            const lineId = chain[hop].lineId;
            const cards2 = this.lineCards.get(lineId) ?? [];
            const cutCard = chain[hop + 1]?.forkCard;
            for (const card of cards2) {
              const ordinal = this.ordinalByCard.get(card);
              if (ordinal !== void 0 && (card.branches?.length ?? 0) > 0) {
                points.push({
                  ordinal,
                  lineId,
                  siblings: (card.branches ?? []).map((branch) => branch.id)
                });
              }
              if (cutCard !== void 0 && card === cutCard) break;
            }
          }
          return points;
        }
        /**
         * What the fork card's own line plays next — the main chip's command, so it
         * reads like its siblings' chips, which show what each branch plays first.
         *
         * @param point a fork point from {@link branchPointsOnPath}
         * @returns the command of the first turn card after the fork card on
         *   `point.lineId`, or undefined when that line ends at the fork card
         */
        continuationCommandOf(point) {
          const forkCard = this.cardByOrdinal.get(point.ordinal);
          const cards2 = this.lineCards.get(point.lineId) ?? [];
          const at = forkCard === void 0 ? -1 : cards2.indexOf(forkCard);
          if (at < 0) return void 0;
          return cards2.slice(at + 1).find((card) => card.type === "turn" && card.command !== void 0)?.command;
        }
        /**
         * Whether a Branch gesture is offered on this card: it must be bound, on
         * the active path, and not the path's tip (typing already continues the
         * recording there). The opening card forks like any other: its branch is
         * an alternate first command.
         */
        canBranch(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0) return false;
          if (card.ending !== void 0) return false;
          const path = this.pathCardsOf(this.active);
          const index = path.indexOf(card);
          return index >= 0 && index < path.length - 1;
        }
        /**
         * Forks on the card at `ordinal` with the typed alternate (D2: the fork
         * lives ON the card branched from; the alternative's own cards follow as
         * the author plays them). The new line becomes active and is pending until
         * its replayed turn lands. Returns the new line id, or null when the card
         * cannot fork ({@link canBranch}).
         */
        branch(ordinal, command) {
          if (!this.canBranch(ordinal)) return null;
          const card = this.cardByOrdinal.get(ordinal);
          let owner = this.doc.id;
          for (const { lineId } of this.chainOf(this.active)) {
            if ((this.lineCards.get(lineId) ?? []).includes(card)) owner = lineId;
          }
          const id = this.freshId();
          const branch = { id, cards: [] };
          (card.branches ??= []).push(branch);
          this.lineCards.set(id, branch.cards);
          this.lineMeta.set(id, { parentLine: owner, forkCard: card, branch });
          this.bindCursor.set(id, 0);
          this.pending.set(id, command);
          this.active = id;
          return id;
        }
        /** Every line inside `id`'s subtree, `id` included. */
        subtreeLines(id) {
          const doomed = /* @__PURE__ */ new Set([id]);
          for (; ; ) {
            const before = doomed.size;
            for (const [lineId, meta] of this.lineMeta) {
              if (doomed.has(meta.parentLine)) doomed.add(lineId);
            }
            if (doomed.size === before) break;
          }
          return doomed;
        }
        /** Drop the session bindings of `card` and everything under it (its
         *  branches' cards recursively included). */
        unbindSubtree(card) {
          const ordinal = this.ordinalByCard.get(card);
          if (ordinal !== void 0) {
            this.cardByOrdinal.delete(ordinal);
            this.roomByOrdinal.delete(ordinal);
          }
          this.ordinalByCard.delete(card);
          for (const branch of card.branches ?? []) {
            for (const nested of branch.cards) this.unbindSubtree(nested);
          }
        }
        /**
         * Deletes a branch whole (the chip's ✕): the branch entry leaves its fork
         * card, and every nested line goes with it. Returns the surviving parent
         * line and whether the VIEWED line died (the caller replays the parent
         * live) — or null for the main line, which never deletes.
         */
        deleteBranch(id) {
          const meta = this.lineMeta.get(id);
          if (meta === void 0) return null;
          const wasActive = this.subtreeLines(id).has(this.active);
          const parentLine = meta.parentLine;
          for (const card of meta.branch.cards) this.unbindSubtree(card);
          const siblings = (meta.forkCard.branches ?? []).filter((branch) => branch !== meta.branch);
          if (siblings.length > 0) meta.forkCard.branches = siblings;
          else delete meta.forkCard.branches;
          this.rebuildLineRegistry();
          if (wasActive) this.active = parentLine;
          return { parentLine, wasActive };
        }
        /**
         * Tail-cut (D4/Q-4, the card's ✕): discard the card at `ordinal` and
         * everything after it on its own line — descendants and their branches
         * included. Only a bound TURN card cuts (the opening is the session's
         * fabric, not an authored turn). Returns the cut line and
         * whether the viewed line survived — the caller replays the line to
         * realign the engine (the session IS a replay of the tree) — or null when
         * the card cannot cut.
         */
        tailCut(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0 || card.type !== "turn") return null;
          let lineId;
          for (const [id, cards3] of this.lineCards) {
            if (cards3.includes(card)) {
              lineId = id;
              break;
            }
          }
          if (lineId === void 0) return null;
          const cards2 = this.lineCards.get(lineId);
          const index = cards2.indexOf(card);
          const activeBefore = this.active;
          const removed = cards2.splice(index);
          for (const gone of removed) this.unbindSubtree(gone);
          this.rebuildLineRegistry();
          const activeSurvived = this.lineCards.has(activeBefore);
          this.active = activeSurvived ? activeBefore : lineId;
          return { lineId, activeSurvived };
        }
        // ── splice (D4 — the model operation; gesture chrome is design-phase) ──
        /**
         * Splice a turn IN after the card at `afterOrdinal` on its own line. The
         * new card is unbound — the whole-path replay that follows re-derives
         * every downstream card and binds it ({@link beginRebindAll}).
         */
        spliceIn(afterOrdinal, command) {
          const card = this.cardByOrdinal.get(afterOrdinal);
          if (card === void 0) return false;
          for (const cards2 of this.lineCards.values()) {
            const index = cards2.indexOf(card);
            if (index >= 0) {
              cards2.splice(index + 1, 0, { type: "turn", command });
              this.rebuildLineRegistry();
              return true;
            }
          }
          return false;
        }
        /**
         * Splice a turn OUT: remove the single card at `ordinal`, keeping what
         * follows. Its branches fork from a state that no longer exists, so they
         * go with it. Only a turn card splices out.
         */
        spliceOut(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0 || card.type !== "turn") return false;
          for (const cards2 of this.lineCards.values()) {
            const index = cards2.indexOf(card);
            if (index >= 0) {
              cards2.splice(index, 1);
              this.unbindSubtree(card);
              this.rebuildLineRegistry();
              return true;
            }
          }
          return false;
        }
        // ── authoring (assertions live in the card — D2) ───────────────────────
        /** The card's authored assertions, if any (readonly by convention). */
        claimsOf(ordinal) {
          return this.cardByOrdinal.get(ordinal)?.assertions;
        }
        /** True when the card explicitly runs-without-asserting — the `[SKIP]`
         *  demotion, visible in the JSON (`skip: true`). */
        claimsNothing(ordinal) {
          return this.cardByOrdinal.get(ordinal)?.skip === true;
        }
        mutable(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card === void 0) return void 0;
          return card.assertions ??= {};
        }
        /** Authoring a claim onto a recorded `[SKIP]` card lifts the demotion —
         *  the author is asserting again, and the JSON says so. */
        liftSkip(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          if (card?.skip === true) delete card.skip;
        }
        /** Drop empty family arrays; drop the whole object when nothing remains —
         *  the card is then honestly bare in the JSON (and a run fails it by
         *  name; deleting your last claim is a visible choice, never silent). */
        normalize(ordinal) {
          const card = this.cardByOrdinal.get(ordinal);
          const a = card?.assertions;
          if (card === void 0 || a === void 0) return;
          if (a.contains !== void 0 && a.contains.length === 0) delete a.contains;
          if (a.notContains !== void 0 && a.notContains.length === 0) delete a.notContains;
          if (a.states !== void 0 && a.states.length === 0) delete a.states;
          if (a.events !== void 0 && a.events.length === 0) delete a.events;
          if (a.channels !== void 0 && a.channels.length === 0) delete a.channels;
          if (Object.keys(a).length === 0) delete card.assertions;
        }
        addContains(ordinal, text3) {
          this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          (a.contains ??= []).push(text3);
          return true;
        }
        addNotContains(ordinal, text3) {
          this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          (a.notContains ??= []).push(text3);
          return true;
        }
        /** Set (or clear) the exact literal block — the turn's whole output as
         *  lines, captured by the caller at toggle time (the document's shape). */
        setExact(ordinal, lines) {
          if (lines !== null) this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          if (lines === null) delete a.exact;
          else a.exact = [...lines];
          this.normalize(ordinal);
          return true;
        }
        addState(ordinal, expression) {
          this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          (a.states ??= []).push(expression);
          return true;
        }
        addEvent(ordinal, type) {
          this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          (a.events ??= []).push(type);
          return true;
        }
        addChannel(ordinal, claim) {
          this.liftSkip(ordinal);
          const a = this.mutable(ordinal);
          if (a === void 0) return false;
          (a.channels ??= []).push({ ...claim });
          return true;
        }
        removeContains(ordinal, index) {
          const a = this.mutable(ordinal);
          if (a === void 0 || a.contains === void 0) return;
          a.contains.splice(index, 1);
          this.normalize(ordinal);
        }
        removeNotContains(ordinal, index) {
          const a = this.mutable(ordinal);
          if (a === void 0 || a.notContains === void 0) return;
          a.notContains.splice(index, 1);
          this.normalize(ordinal);
        }
        removeState(ordinal, index) {
          const a = this.mutable(ordinal);
          if (a === void 0 || a.states === void 0) return;
          a.states.splice(index, 1);
          this.normalize(ordinal);
        }
        removeEvent(ordinal, index) {
          const a = this.mutable(ordinal);
          if (a === void 0 || a.events === void 0) return;
          a.events.splice(index, 1);
          this.normalize(ordinal);
        }
        removeChannel(ordinal, index) {
          const a = this.mutable(ordinal);
          if (a === void 0 || a.channels === void 0) return;
          a.channels.splice(index, 1);
          this.normalize(ordinal);
        }
        // ── undo (authoring gestures only; structure ops clear the stack) ──────
        /** Capture every card's authored assertions (deep copy, card-keyed). */
        captureAuthoring() {
          const claims = /* @__PURE__ */ new Map();
          const walk2 = (cards2) => {
            for (const card of cards2) {
              claims.set(card, cloneAssertions(card.assertions));
              for (const branch of card.branches ?? []) walk2(branch.cards);
            }
          };
          walk2(this.doc.cards);
          return { claims };
        }
        /** Put a captured authoring state back — the ⌘Z gesture's whole act. */
        restoreAuthoring(memento) {
          for (const [card, assertions] of memento.claims) {
            if (assertions === void 0) delete card.assertions;
            else card.assertions = cloneAssertions(assertions);
          }
        }
      };
    }
  });

  // tools/ide/web/testing-surface/src/picker.ts
  function closePicker() {
    openPickerElement?.remove();
    openPickerElement = null;
    if (outsideListener) {
      document.removeEventListener("mousedown", outsideListener);
      outsideListener = null;
    }
  }
  function mountPicker(anchor) {
    return mountAnchored(anchor, "ts-picker");
  }
  function mountAnchored(anchor, className) {
    closePicker();
    const menu = document.createElement("div");
    menu.className = className;
    const rect = anchor.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 340))}px`;
    menu.style.top = `${rect.bottom + 4}px`;
    document.body.appendChild(menu);
    openPickerElement = menu;
    outsideListener = (event) => {
      if (openPickerElement && !openPickerElement.contains(event.target)) closePicker();
    };
    setTimeout(() => {
      if (outsideListener) document.addEventListener("mousedown", outsideListener);
    }, 0);
    return menu;
  }
  function showNotice(anchor, head, text3) {
    const menu = mountPicker(anchor);
    const header = document.createElement("div");
    header.className = "ts-picker-head";
    header.textContent = head;
    const body = document.createElement("div");
    body.className = "ts-picker-notice";
    body.textContent = text3;
    menu.append(header, body);
  }
  function showListPicker(anchor, head, items, onPick) {
    const menu = mountPicker(anchor);
    const header = document.createElement("div");
    header.className = "ts-picker-head";
    header.textContent = head;
    menu.appendChild(header);
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ts-picker-empty";
      empty.textContent = "nothing captured this turn";
      menu.appendChild(empty);
      return;
    }
    items.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "ts-item";
      row.textContent = item;
      row.addEventListener("click", () => {
        onPick(item, index);
        closePicker();
      });
      menu.appendChild(row);
    });
  }
  function showStatePicker(anchor, facts, onPick) {
    const menu = mountPicker(anchor);
    const header = document.createElement("div");
    header.className = "ts-picker-head";
    const title = document.createElement("span");
    title.textContent = "world after this turn";
    const groupToggle = document.createElement("button");
    groupToggle.className = "ts-picker-group-toggle";
    groupToggle.textContent = "Grouped";
    header.append(title, groupToggle);
    menu.appendChild(header);
    const filter = document.createElement("input");
    filter.className = "ts-picker-filter";
    filter.placeholder = "filter\u2026";
    menu.appendChild(filter);
    const list = document.createElement("div");
    list.className = "ts-picker-list";
    menu.appendChild(list);
    let grouped = false;
    const collapsed = /* @__PURE__ */ new Set();
    const factRow = (fact) => {
      const row = document.createElement("div");
      row.className = "ts-item";
      row.textContent = fact.label;
      row.title = fact.expression;
      row.addEventListener("click", () => {
        onPick(fact);
        closePicker();
      });
      return row;
    };
    const render = () => {
      const query = filter.value.trim().toLowerCase();
      const hits = facts.filter((fact) => query === "" || fact.label.toLowerCase().includes(query) || fact.expression.toLowerCase().includes(query));
      list.textContent = "";
      if (hits.length === 0) {
        const empty = document.createElement("div");
        empty.className = "ts-picker-empty";
        empty.textContent = facts.length === 0 ? "no unseen facts this turn" : "no matches";
        list.appendChild(empty);
        return;
      }
      if (!grouped) {
        for (const fact of hits) list.appendChild(factRow(fact));
        return;
      }
      const kinds = [...new Set(hits.map((fact) => fact.kind))];
      for (const kind of kinds) {
        const sectionHead = document.createElement("div");
        sectionHead.className = "ts-picker-section";
        const folded = query === "" && collapsed.has(kind);
        sectionHead.textContent = `${folded ? "\u25B8" : "\u25BE"} ${kind}`;
        sectionHead.addEventListener("click", () => {
          if (collapsed.has(kind)) collapsed.delete(kind);
          else collapsed.add(kind);
          render();
        });
        list.appendChild(sectionHead);
        if (folded) continue;
        for (const fact of hits.filter((f) => f.kind === kind)) {
          list.appendChild(factRow(fact));
        }
      }
    };
    groupToggle.addEventListener("click", () => {
      grouped = !grouped;
      groupToggle.classList.toggle("ts-active", grouped);
      render();
    });
    filter.addEventListener("input", render);
    render();
    filter.focus();
  }
  var openPickerElement, outsideListener;
  var init_picker = __esm({
    "tools/ide/web/testing-surface/src/picker.ts"() {
      "use strict";
      openPickerElement = null;
      outsideListener = null;
    }
  });

  // packages/ide-protocol/src/claim-output.ts
  function isObject3(v) {
    return typeof v === "object" && v !== null;
  }
  function isStringArray2(v) {
    return Array.isArray(v) && v.every((entry) => typeof entry === "string");
  }
  function hasWhere(v) {
    const line = v.line;
    return isObject3(line) && typeof line.id === "string" && typeof line.label === "string" && typeof v.turn === "number" && (v.cardId === void 0 || typeof v.cardId === "string");
  }
  function isClaimJsonOutput(value) {
    if (!isObject3(value)) return false;
    switch (value.kind) {
      case "offer":
        return hasWhere(value) && isStringArray2(value.offer);
      case "proposal":
        return hasWhere(value) && typeof value.name === "string" && typeof value.fact === "string" && isStringArray2(value.rooms) && isStringArray2(value.things) && isStringArray2(value.trimmed) && isStringArray2(value.verbs) && typeof value.block === "string";
      case "written":
        return hasWhere(value) && typeof value.name === "string" && typeof value.fact === "string" && typeof value.claimsFile === "string" && typeof value.created === "boolean" && typeof value.pinned === "boolean" && (value.manifestKey === void 0 || typeof value.manifestKey === "string") && isStringArray2(value.files);
      case "error":
        return typeof value.message === "string";
      default:
        return false;
    }
  }
  var init_claim_output = __esm({
    "packages/ide-protocol/src/claim-output.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/lock.ts
  function applyLockWritten(model2, cardId, written) {
    if (written.manifestKey !== void 0) model2.setClaimsFile(written.manifestKey);
    return model2.lockOnCard(cardId, written.name);
  }
  function lockArgumentsOf(step) {
    const args = ["claim", step.line, "--at", String(step.turn), "--json"];
    if (step.fact === void 0) return args;
    args.splice(2, 0, step.fact);
    if (step.name !== void 0 && step.name !== step.fact) args.push("--name", step.name);
    if (step.needs === void 0) {
      args.push("--propose");
      return args;
    }
    args.push("--rooms", step.needs.rooms.join(", "), "--things", step.needs.things.join(", "), "--verbs", step.needs.verbs.join(", "), "--fragment-only");
    return args;
  }
  function decodeLockResult(text3) {
    const line = text3.split("\n").map((entry) => entry.trim()).find((entry) => entry.startsWith("{"));
    if (line === void 0) return { kind: "error", message: text3.trim().length > 0 ? text3.trim() : "the lock command printed nothing" };
    try {
      const parsed = JSON.parse(line);
      if (isClaimJsonOutput(parsed)) return parsed;
      return { kind: "error", message: `the lock command printed an object the tab does not recognise: ${line.slice(0, 200)}` };
    } catch {
      return { kind: "error", message: `the lock command printed something that is not JSON: ${line.slice(0, 200)}` };
    }
  }
  var init_lock = __esm({
    "tools/ide/web/testing-surface/src/lock.ts"() {
      "use strict";
      init_claim_output();
    }
  });

  // tools/ide/web/testing-surface/src/lock-sheet.ts
  function showLockSheet(anchor, proposal, onKeep) {
    const sheet = mountAnchored(anchor, "ts-picker ts-lock-sheet");
    const head = document.createElement("div");
    head.className = "ts-picker-head";
    head.textContent = "lock this claim";
    sheet.appendChild(head);
    const fact = document.createElement("div");
    fact.className = "ts-lock-fact";
    fact.textContent = proposal.fact;
    sheet.appendChild(fact);
    const nameInput = document.createElement("input");
    nameInput.className = "ts-picker-filter ts-lock-name";
    nameInput.value = proposal.name;
    nameInput.title = "The claim's name in the fragment";
    sheet.appendChild(nameInput);
    const trimmed = new Set(proposal.trimmed);
    const rows = [
      { key: "rooms", label: "needs rooms", names: proposal.rooms },
      { key: "things", label: "needs things", names: [...proposal.things, ...proposal.trimmed.filter((name) => !proposal.things.includes(name))] },
      { key: "verbs", label: "needs verbs", names: proposal.verbs }
    ];
    const chips = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const label = document.createElement("div");
      label.className = "ts-picker-section";
      label.textContent = row.label;
      sheet.appendChild(label);
      const list = document.createElement("div");
      list.className = "ts-lock-chips";
      list.dataset.tsLockList = row.key;
      const states = row.names.map((name) => ({ name, on: !trimmed.has(name) }));
      chips.set(row.key, states);
      for (const state of states) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `ts-lock-chip${state.on ? " ts-on" : ""}${trimmed.has(state.name) ? " ts-trimmed" : ""}`;
        chip.textContent = state.name;
        chip.title = trimmed.has(state.name) ? "the claim cannot depend on this \u2014 kept off unless you turn it on" : "click to leave it out";
        chip.addEventListener("click", () => {
          state.on = !state.on;
          chip.classList.toggle("ts-on", state.on);
        });
        list.appendChild(chip);
      }
      if (states.length === 0) {
        const none = document.createElement("span");
        none.className = "ts-picker-empty";
        none.textContent = "(none)";
        list.appendChild(none);
      }
      sheet.appendChild(list);
    }
    const actions = document.createElement("div");
    actions.className = "ts-lock-actions";
    const keep = document.createElement("button");
    keep.type = "button";
    keep.className = "ts-lock-keep";
    keep.textContent = "Keep";
    keep.addEventListener("click", () => {
      const picked = (key) => (chips.get(key) ?? []).filter((state) => state.on).map((state) => state.name);
      const name = nameInput.value.trim() || proposal.fact;
      closePicker();
      onKeep(name, { rooms: picked("rooms"), things: picked("things"), verbs: picked("verbs") });
    });
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "ts-lock-cancel";
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", () => closePicker());
    actions.append(keep, cancel);
    sheet.appendChild(actions);
    nameInput.focus();
  }
  var init_lock_sheet = __esm({
    "tools/ide/web/testing-surface/src/lock-sheet.ts"() {
      "use strict";
      init_picker();
    }
  });

  // tools/ide/web/testing-surface/src/rename-emitted.ts
  function isStringList(value) {
    return Array.isArray(value) && value.every((entry) => typeof entry === "string");
  }
  function isOneWord(value) {
    return typeof value === "string" && value !== "" && !/\s/.test(value);
  }
  function readRenameRequest(value) {
    if (typeof value !== "object" || value === null) return void 0;
    const { from, to, things, cards: cards2, id } = value;
    if (!isOneWord(from) || !isOneWord(to) || !isStringList(things)) return void 0;
    if (cards2 !== void 0 && !isStringList(cards2)) return void 0;
    if (id !== void 0 && typeof id !== "string") return void 0;
    return { from, to, things, ...cards2 !== void 0 ? { cards: cards2 } : {}, ...id !== void 0 ? { id } : {} };
  }
  function requestId(value) {
    if (typeof value !== "object" || value === null) return {};
    const { id } = value;
    return typeof id === "string" ? { id } : {};
  }
  function renameEmittedStep(model2, value, state) {
    const id = requestId(value);
    const request = readRenameRequest(value);
    if (request === void 0) return { refused: "malformed", ...id };
    if (state.writeLocked) return { refused: "locked", ...id };
    if (state.busy) return { refused: "busy", ...id };
    return { cards: model2.renameEmitted(request.from, request.to, request.things, request.cards), ...id };
  }
  function renameEmittedOnPage(model2, value, state, page) {
    const answer = renameEmittedStep(model2, value, state);
    if ("cards" in answer && answer.cards.length > 0) {
      page.clearUndo();
      page.update();
    }
    page.post(answer);
  }
  var init_rename_emitted = __esm({
    "tools/ide/web/testing-surface/src/rename-emitted.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/staleness.ts
  function cardFingerprint(card) {
    const { branches: _branches, continuation: _continuation, ...own } = card;
    return JSON.stringify(sortKeysDeep2(own));
  }
  function captureBaseline(tree, build) {
    const paths = {};
    const fingerprints = {};
    for (const lineId of tree.lineIds()) {
      const cards2 = tree.pathCardsOf(lineId);
      paths[lineId] = cards2.map((card, index) => cardIdOf(card, index));
      cards2.forEach((card, index) => {
        fingerprints[cardIdOf(card, index)] = cardFingerprint(card);
      });
    }
    return { ...build !== void 0 ? { build } : {}, paths, fingerprints };
  }
  function isLineStale(baseline, tree, lineId, currentBuild2) {
    if (buildDiffers(baseline.build, currentBuild2)) return true;
    const was = baseline.paths[lineId];
    if (was === void 0) return false;
    const cards2 = tree.pathCardsOf(lineId);
    if (cards2.length !== was.length) return true;
    for (let index = 0; index < cards2.length; index += 1) {
      const id = cardIdOf(cards2[index], index);
      if (id !== was[index]) return true;
      if (cardFingerprint(cards2[index]) !== baseline.fingerprints[id]) return true;
    }
    return false;
  }
  function areDerivedStale(baseline, currentBuild2) {
    return buildDiffers(baseline.build, currentBuild2);
  }
  function evaluateStaleness(state, tree, currentBuild2) {
    const baseline = state.baseline;
    if (baseline === void 0 || state.inFlight) return false;
    for (const [lineId, result] of state.results) {
      if (isLineStale(baseline, tree, lineId, currentBuild2)) result.stale = true;
      else delete result.stale;
    }
    if (areDerivedStale(baseline, currentBuild2)) state.derivedStale = true;
    else delete state.derivedStale;
    return true;
  }
  function buildDiffers(was, now) {
    return was !== void 0 && now !== void 0 && was !== now;
  }
  function storedRunOf(state) {
    if (state.inFlight || state.baseline === void 0) return void 0;
    if (state.results.size === 0 && state.derived.length === 0) return void 0;
    const lines = [];
    for (const [id, result] of state.results) {
      lines.push({
        id,
        status: result.status,
        passed: result.passed,
        failed: result.failed,
        ...result.firstFailure !== void 0 ? { firstFailure: result.firstFailure } : {},
        moreFailures: result.moreFailures,
        ...result.label !== void 0 ? { label: result.label } : {}
      });
    }
    return {
      version: 1,
      baseline: state.baseline,
      lines,
      derived: state.derived.filter((row) => row.status === "failed" || row.status === "error"),
      ...state.derivedSummary !== void 0 ? { derivedSummary: state.derivedSummary } : {}
    };
  }
  function restoreRun(state, stored) {
    if (!isStoredRun(stored)) return false;
    state.inFlight = false;
    state.results.clear();
    state.labels.clear();
    state.pendingCommands.clear();
    state.replaying.clear();
    for (const line of stored.lines) {
      state.results.set(line.id, {
        status: line.status,
        passed: line.passed,
        failed: line.failed,
        commands: [],
        ...line.firstFailure !== void 0 ? { firstFailure: line.firstFailure } : {},
        moreFailures: line.moreFailures,
        ...line.label !== void 0 ? { label: line.label } : {}
      });
      if (line.label !== void 0) state.labels.set(line.id, line.label);
    }
    state.derived = [...stored.derived];
    if (stored.derivedSummary !== void 0) state.derivedSummary = stored.derivedSummary;
    else delete state.derivedSummary;
    state.baseline = stored.baseline;
    delete state.tally;
    delete state.note;
    return true;
  }
  function isStoredRun(value) {
    if (typeof value !== "object" || value === null) return false;
    const run = value;
    if (run.version !== 1) return false;
    const baseline = run.baseline;
    if (typeof baseline !== "object" || baseline === null) return false;
    if (typeof baseline.paths !== "object" || baseline.paths === null) return false;
    if (typeof baseline.fingerprints !== "object" || baseline.fingerprints === null) return false;
    if (baseline.build !== void 0 && typeof baseline.build !== "string") return false;
    if (!Array.isArray(run.lines) || !Array.isArray(run.derived)) return false;
    return run.lines.every((line) => {
      if (typeof line !== "object" || line === null) return false;
      const entry = line;
      return typeof entry.id === "string" && typeof entry.status === "string" && LINE_STATUSES.has(entry.status) && typeof entry.passed === "number" && typeof entry.failed === "number" && typeof entry.moreFailures === "number";
    });
  }
  function cardIdOf(card, index) {
    return card.id ?? `#${index}`;
  }
  function sortKeysDeep2(value) {
    if (Array.isArray(value)) return value.map(sortKeysDeep2);
    if (typeof value === "object" && value !== null) {
      const sorted = {};
      for (const key of Object.keys(value).sort()) {
        const entry = value[key];
        if (entry !== void 0) sorted[key] = sortKeysDeep2(entry);
      }
      return sorted;
    }
    return value;
  }
  var LINE_STATUSES;
  var init_staleness = __esm({
    "tools/ide/web/testing-surface/src/staleness.ts"() {
      "use strict";
      LINE_STATUSES = /* @__PURE__ */ new Set(["passed", "failed", "error", "unreached", "skipped"]);
    }
  });

  // tools/ide/web/testing-surface/src/turn-pacer.ts
  var TurnPacer;
  var init_turn_pacer = __esm({
    "tools/ide/web/testing-surface/src/turn-pacer.ts"() {
      "use strict";
      TurnPacer = class {
        /** The driver's waits, each answered by the next turn to land. */
        waiters = [];
        /** A driver fence has arrived and the driver has not waited since. */
        holding = false;
        /** A turn landed during the hold and is kept for the driver's next wait. */
        kept = false;
        /**
         * A driver fence arrived: a turn that lands from now until the driver's
         * next wait is kept for that wait.
         */
        holdForDriver() {
          this.holding = true;
          this.kept = false;
        }
        /**
         * A turn landed. It answers every wait registered; with none registered it
         * is kept only while a driver fence's hold is open, and otherwise forgotten.
         */
        landed() {
          if (this.waiters.length > 0) {
            const waiters = this.waiters;
            this.waiters = [];
            for (const answer of waiters) answer();
            return;
          }
          if (this.holding) this.kept = true;
        }
        /**
         * Waits for the next turn to land.
         *
         * @param timeoutMs how long to wait
         * @returns true when a turn landed, or had landed since the driver's fence;
         *   false when none did inside the timeout
         */
        next(timeoutMs) {
          const kept = this.kept;
          this.holding = false;
          this.kept = false;
          if (kept) return Promise.resolve(true);
          return new Promise((resolve) => {
            const answer = () => {
              clearTimeout(timer);
              resolve(true);
            };
            const timer = setTimeout(() => {
              this.waiters = this.waiters.filter((each) => each !== answer);
              resolve(false);
            }, timeoutMs);
            this.waiters.push(answer);
          });
        }
        /** The driver's operation is over: nothing is held and nothing is kept for a later one. */
        release() {
          this.holding = false;
          this.kept = false;
        }
      };
    }
  });

  // tools/ide/web/testing-surface/src/busy.ts
  function busyLabel(kind, done, total) {
    const verb = kind === "restore" ? "Restoring session" : "Replaying line";
    if (total <= 0) return `${verb}\u2026`;
    return `${verb} \u2014 ${Math.min(Math.max(done, 0), total)} of ${total}\u2026`;
  }
  var init_busy = __esm({
    "tools/ide/web/testing-surface/src/busy.ts"() {
      "use strict";
    }
  });

  // tools/ide/web/testing-surface/src/main.ts
  var main_exports = {};
  function promptLabel() {
    return document.querySelector('.sharpee-input-prompt, [data-role="prompt"], #sharpee-input-prompt');
  }
  function showPrompt() {
    const label = promptLabel();
    const input = document.getElementById("command-input");
    const want = endedPromptOf(storyEnded, platformPrompt);
    if (label && label.textContent !== want.label) label.textContent = want.label;
    if (input && input.placeholder !== want.placeholder) input.placeholder = want.placeholder;
  }
  function watchPrompt() {
    const label = promptLabel();
    const input = document.getElementById("command-input");
    const observer = new MutationObserver(() => {
      const ours = endedPromptOf(true, platformPrompt);
      if (label && label.textContent !== ours.label) platformPrompt.label = label.textContent ?? "";
      if (input && input.placeholder !== ours.placeholder) platformPrompt.placeholder = input.placeholder;
      if (storyEnded) showPrompt();
    });
    if (label) {
      platformPrompt.label = label.textContent ?? platformPrompt.label;
      observer.observe(label, { childList: true, characterData: true, subtree: true });
    }
    if (input) {
      platformPrompt.placeholder = input.placeholder;
      observer.observe(input, { attributes: true, attributeFilter: ["placeholder"] });
    }
  }
  function recordBehind(ordinal) {
    return ordinal === 0 && bootRecordOrdinal !== void 0 ? records.get(bootRecordOrdinal) : records.get(ordinal);
  }
  function turnSource(ordinal) {
    const record = records.get(ordinal);
    if (!record || typeof record.output !== "string") return void 0;
    const channelValues = {};
    for (const capture of record.captures ?? []) {
      channelValues[capture.channel] = [...channelValues[capture.channel] ?? [], ...capture.values];
    }
    return { output: record.output, channelValues };
  }
  function assertionLinesFor(ordinal) {
    return cardAssertionLines({ model }, ordinal);
  }
  function characterExplainFor(ordinal) {
    const source = recordBehind(ordinal);
    if (!source) return [];
    const captures = capturesOf(source);
    const names = /* @__PURE__ */ new Map();
    for (const entity of source.world?.entities ?? []) {
      if (entity.id !== void 0) names.set(entity.id, entity.name);
    }
    const nameOf = (id) => names.get(id);
    return [
      ...explainGroups(characterRowsOf(captures), nameOf),
      ...sceneExplainGroups(sceneRowsOf(captures), nameOf),
      ...affordanceGroupsOf(captures, nameOf),
      ...threadAffordanceGroupsOf(captures, nameOf)
    ];
  }
  function removeAssertion(del) {
    switch (del.kind) {
      case "contains":
        model.removeContains(del.ordinal, del.index);
        break;
      case "notContains":
        model.removeNotContains(del.ordinal, del.index);
        break;
      case "state":
        model.removeState(del.ordinal, del.index);
        break;
      case "event":
        model.removeEvent(del.ordinal, del.index);
        break;
      case "channel":
        model.removeChannel(del.ordinal, del.index);
        break;
      case "exact":
        model.setExact(del.ordinal, null);
        break;
    }
  }
  function pushUndo() {
    undoStack.push(model.captureAuthoring());
    if (undoStack.length > UNDO_DEPTH) undoStack.shift();
  }
  function clearUndo() {
    undoStack.length = 0;
  }
  function performUndo() {
    if (driverBusy || replayActive) return;
    const memento = undoStack.pop();
    if (!memento) return;
    model.restoreAuthoring(memento);
    update();
  }
  function attachOutline() {
    const host = document.getElementById("ts-outline");
    if (host) outline.attach(host);
  }
  function renderOutline() {
    const manifest = outlineOf(model.document);
    const keep = failNav.only ? narrowedLineIds(runState, failNav.query) : void 0;
    outline.render(manifest, model.activeLine, (lineId) => verdictOfResult(runState.results.get(lineId)), keep);
    const position = document.getElementById("ts-position");
    if (position) renderPosition(position, positionOf(manifest, model.activeLine));
  }
  function runSnapshot() {
    const lines = model.lineIds().filter((id) => id === model.mainLine ? model.hasOpening : true).map((id) => ({
      id,
      label: model.labelOf(id),
      pending: model.isPending(id),
      turns: model.ownCommandsOf(id).length
    }));
    return runLogSnapshotOf(runState, lines, model.hasOpening, failureHeaderOf(runState, failNav));
  }
  function postRunSnapshot() {
    runSnapshots.request();
  }
  function renderRun() {
    renderOutline();
    postRunSnapshot();
  }
  function startRun() {
    if (runState.inFlight || driverBusy || replayActive) return "busy";
    failNav.index = void 0;
    beginRun(runState);
    runState.baseline = captureBaseline(model, currentBuild);
    renderRun();
    postToBridge2({ run: true });
    return "started";
  }
  function renameEmitted(request) {
    renameEmittedOnPage(
      model,
      request,
      { busy: driverBusy || replayActive || runState.inFlight, writeLocked: documentWriteLocked },
      { clearUndo, update, post: (answer) => postToBridge2({ renamed: answer }) }
    );
  }
  function clearRun() {
    if (runState.inFlight) return "busy";
    resetRun(runState);
    failNav.index = void 0;
    failNav.only = false;
    failNav.query = "";
    lastStoredRun = void 0;
    renderRun();
    postState();
    return "reset";
  }
  function deliverLogGesture(text3) {
    const gesture = readRunLogGesture(text3);
    if (gesture === void 0) return;
    if ("visit" in gesture) {
      void visitFailure(gesture.visit);
    } else if ("step" in gesture) {
      void stepFailure(gesture.step);
    } else if ("failuresOnly" in gesture) {
      failNav.only = gesture.failuresOnly;
      if (!gesture.failuresOnly) failNav.query = "";
      renderRun();
    } else {
      failNav.query = gesture.failureFilter;
      failNav.index = void 0;
      renderRun();
    }
  }
  function deliverRunLine(text3) {
    foldRunLine(runState, text3);
    renderRun();
  }
  function deliverLockResult(text3) {
    const pending = pendingLock;
    pendingLock = void 0;
    if (pending === void 0) return;
    const result = decodeLockResult(text3);
    const next = (step) => {
      pendingLock = { ...pending, step };
      postToBridge2({ lock: { args: lockArgumentsOf(step) } });
    };
    switch (result.kind) {
      case "offer":
        if (result.offer.length === 0) {
          showNotice(pending.anchor, "lock", "Nothing this line changed by this turn can be stated as a claim.");
          return;
        }
        showListPicker(pending.anchor, "true now and not at boot \u2014 lock one", result.offer, (fact) => next({ ...pending.step, fact }));
        return;
      case "proposal":
        showLockSheet(pending.anchor, result, (name, needs) => next({ ...pending.step, fact: result.fact, name, needs }));
        return;
      case "written": {
        applyLockWritten(model, pending.cardId, result);
        clearUndo();
        update();
        trace(`lock: pinned "${result.name}" on card ${pending.cardId} (${result.files.join(", ")})`);
        return;
      }
      case "error":
        showNotice(pending.anchor, "lock refused", result.message);
        return;
    }
  }
  function deliverRunExit(ok, note) {
    finishRun(runState, ok, note);
    evaluateStaleness2();
    renderRun();
    postState();
  }
  function deliverRunStart(build) {
    currentBuild = build;
    if (runState.baseline !== void 0) runState.baseline.build = build;
  }
  function deliverBuildChanged(build) {
    currentBuild = build;
    evaluateStaleness2();
    renderRun();
  }
  function evaluateStaleness2() {
    evaluateStaleness(runState, model, currentBuild);
  }
  function trace(what) {
    postToHost("testingConsole", "driver: " + what);
  }
  function postToBridge2(payload) {
    postToHost("testingSurface", JSON.stringify(payload));
  }
  function update() {
    if (!driverBusy) {
      const files = model.files();
      const { written, removed } = diffTreeFiles(lastTreeFiles, files);
      if (Object.keys(written).length > 0 || removed.length > 0) {
        lastTreeFiles = files;
        if (!documentWriteLocked) postToBridge2({ tree: { written, removed } });
        evaluateStaleness2();
      }
      cards.render();
      renderRun();
      postState();
    } else {
      cards.render();
      renderRun();
    }
  }
  function postState() {
    const lastRun = storedRunOf(runState) ?? lastStoredRun;
    lastStoredRun = lastRun;
    postToBridge2({
      state: {
        active: model.activeLine,
        dialogs: [...dialogOutcomes],
        collapsed: [...collapsedRegions],
        ...lastRun !== void 0 ? { lastRun } : {}
      }
    });
  }
  function installDialogHooks() {
    const saveDialog = document.getElementById("save-dialog");
    const restoreDialog = document.getElementById("restore-dialog");
    const startupDialog = document.getElementById("startup-dialog");
    saveDialog?.addEventListener("close", () => {
      if (replayActive) return;
      const name = document.getElementById("save-name-input")?.value;
      pendingDialogOutcome = saveDialog.returnValue === "confirm" && name ? { type: "save", slot: name } : { type: "save", slot: null };
    });
    restoreDialog?.addEventListener("close", () => {
      if (replayActive) return;
      const selected = document.querySelector(
        "#restore-slots-list .save-slot.selected"
      );
      pendingDialogOutcome = restoreDialog.returnValue === "confirm" ? { type: "restore", slot: selected?.dataset.slotName ?? null } : { type: "restore", slot: null };
    });
    const observe = (dialog, drive) => {
      if (!dialog) return;
      new MutationObserver(() => {
        if (dialog.open && replayActive) setTimeout(drive, 0);
      }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
    };
    observe(saveDialog, () => {
      const outcome = armedOutcomeKey ? dialogOutcomes.get(armedOutcomeKey) : void 0;
      const input = document.getElementById("save-name-input");
      if (outcome?.type === "save" && outcome.slot !== null && input) {
        input.value = outcome.slot;
        document.getElementById("save-confirm-btn")?.click();
      } else {
        document.getElementById("save-cancel-btn")?.click();
      }
    });
    observe(restoreDialog, () => {
      const outcome = armedOutcomeKey ? dialogOutcomes.get(armedOutcomeKey) : void 0;
      const slot = outcome?.type === "restore" && outcome.slot !== null ? document.querySelector(
        `#restore-slots-list .save-slot[data-slot-name="${CSS.escape(outcome.slot)}"]`
      ) : null;
      if (slot) {
        slot.click();
        document.getElementById("restore-confirm-btn")?.click();
      } else {
        document.getElementById("restore-cancel-btn")?.click();
      }
    });
    observe(startupDialog, () => {
      document.getElementById("startup-new-btn")?.click();
    });
  }
  function roomOf(record) {
    const capture = (record.captures ?? []).filter((c) => c.channel === "room-name").at(-1);
    return proseTextLinesOf(capture?.values).at(-1);
  }
  function capturesOf(record) {
    const values = {};
    for (const capture of record.captures ?? []) {
      values[capture.channel] = [...values[capture.channel] ?? [], ...capture.values];
    }
    return values;
  }
  function deliver(raw) {
    const record = raw;
    if (!record || typeof record.turn !== "number") return;
    const ending = endingOf(record.captures);
    let endedThisTurn;
    if (ending === "ended" && !storyEnded) {
      storyEnded = true;
      endedThisTurn = endingIdOf(record.captures);
      trace(`story ended at turn ${record.turn}${endedThisTurn ? ` (${endedThisTurn})` : ""}`);
    } else if (ending === "live" && storyEnded) {
      storyEnded = false;
      trace(`story live again at turn ${record.turn}`);
    }
    if (record.restart === true) {
      storyEnded = false;
    }
    showPrompt();
    if (record.restart === true) {
      dropBeforeFence = false;
      if (expectDriverFence) {
        expectDriverFence = false;
        suppressDelivery = true;
        turns.holdForDriver();
        const waiters = fenceWaiters;
        fenceWaiters = [];
        for (const resolve of waiters) resolve();
        return;
      }
      if (lastDeliveredOrdinal !== void 0 && records.get(lastDeliveredOrdinal)?.command === "restart") {
        model.spliceOut(lastDeliveredOrdinal);
      }
      const activeBefore = model.activeLine;
      cards.clear();
      clearUndo();
      records.clear();
      model.beginRebindAll();
      model.activateLine(model.mainLine);
      currentLine = model.mainLine;
      pendingDialogOutcome = null;
      bootCaptures = void 0;
      bootRecordOrdinal = void 0;
      update();
      void replayTree(activeBefore);
      return;
    }
    if (dropBeforeFence) return;
    const boot = isOpeningRecord(record);
    if (suppressDelivery) {
      turns.landed();
      return;
    }
    cards.ensureLayout();
    attachOutline();
    records.set(record.turn, record);
    lastDeliveredOrdinal = record.turn;
    if (boot && currentLine === model.mainLine) {
      bootCaptures = capturesOf(record);
      bootRecordOrdinal = record.turn;
    }
    const room = roomOf(record);
    model.activateLine(currentLine);
    const recorded = recordedTurnAssertions(policy, turnSource(record.turn));
    const openingClaims = boot && currentLine === model.mainLine ? openingDefaultClaims(policy, bootCaptures) : [];
    const openingAssertions = boot ? openingAssertionsOf(openingClaims, recorded.assertions) : void 0;
    model.addTurn({
      ordinal: record.turn,
      command: record.command ?? "",
      boot,
      ...room !== void 0 ? { room } : {},
      ...!boot && recorded.assertions !== void 0 ? { assertions: recorded.assertions } : {},
      ...!boot && recorded.skip === true ? { skip: true } : {},
      ...!boot && endedThisTurn !== void 0 ? { ending: endedThisTurn } : {},
      ...openingAssertions !== void 0 ? { openingAssertions } : {}
    });
    if (pendingDialogOutcome) {
      const at = model.turnIndexOf(record.turn);
      if (at) dialogOutcomes.set(`${at.lineId}:${at.index}`, pendingDialogOutcome);
      pendingDialogOutcome = null;
    }
    if (boot) cards.addOpeningCard(record.turn);
    else cards.addTurnCard(record.turn, currentLine !== model.mainLine);
    update();
    cards.scrollToLatest();
    turns.landed();
  }
  function typeCommand(command) {
    if (storyEnded && blocksCommand(command)) return;
    const input = document.getElementById("command-input");
    if (!input) return;
    input.value = command;
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  }
  function setInputHeld(held, placeholder = "") {
    const input = document.getElementById("command-input");
    if (!input) return;
    input.disabled = held;
    input.placeholder = placeholder;
    if (!held) input.focus();
  }
  function showBusy(text3) {
    document.body.classList.toggle("ts-busy", text3 !== null);
    const bar = document.getElementById("ts-busy");
    const label = document.getElementById("ts-busy-text");
    if (!bar || !label) return;
    bar.hidden = text3 === null;
    label.textContent = text3 ?? "";
  }
  function visitPlan(lineId) {
    return visitPlanOf(model.pathStepsOf(lineId), model.prefixCommandsOf(lineId).length);
  }
  function pathSteps(lineId) {
    const plan = visitPlan(lineId);
    return [...plan.replay, ...plan.live];
  }
  function prefixSteps(lineId) {
    return visitPlan(lineId).replay;
  }
  async function driveFreshBoot(line, replay, live) {
    const wasBusy = driverBusy;
    trace(`boot line ${line}: ${replay.length} replayed + ${live.length} live step(s)`);
    driverBusy = true;
    replayActive = true;
    setInputHeld(true, "replaying\u2026");
    const total = replay.length + live.length;
    let done = 0;
    showBusy(busyLabel("line", done, total));
    const stepLanded = () => {
      done += 1;
      showBusy(busyLabel("line", done, total));
    };
    try {
      localStorage.clear();
      dropBeforeFence = true;
      expectDriverFence = true;
      postToBridge2({ forkBoot: true });
      typeCommand("restart");
      if (!await awaitFence(15e3)) {
        trace(`boot line ${line}: no restart fence in 15s`);
        return "failed";
      }
      suppressDelivery = true;
      if (!await awaitNextTurn(15e3)) {
        trace(`boot line ${line}: no opening in 15s`);
        return "failed";
      }
      for (const step of replay) {
        if (storyEnded) {
          trace(`boot line ${line}: ended during its prefix`);
          return "ended";
        }
        armedOutcomeKey = step.key;
        typeCommand(step.command);
        const landed = await awaitNextTurn(15e3);
        armedOutcomeKey = null;
        if (!landed) {
          trace(`boot line ${line}: prefix step "${step.command}" never landed`);
          return "failed";
        }
        stepLanded();
      }
      suppressDelivery = false;
      currentLine = line;
      model.activateLine(line);
      if (live.length > 0) model.beginRebind(line);
      for (const step of live) {
        if (storyEnded) {
          trace(`boot line ${line}: ended on its own cards`);
          return "ended";
        }
        armedOutcomeKey = step.key;
        typeCommand(step.command);
        const landed = await awaitNextTurn(15e3);
        armedOutcomeKey = null;
        if (!landed) {
          trace(`boot line ${line}: step "${step.command}" never landed`);
          return "failed";
        }
        stepLanded();
      }
      trace(`boot line ${line}: ok`);
      return "ok";
    } finally {
      dropBeforeFence = false;
      expectDriverFence = false;
      suppressDelivery = false;
      turns.release();
      armedOutcomeKey = null;
      replayActive = false;
      driverBusy = wasBusy;
      setInputHeld(driverBusy, driverBusy ? "restoring session\u2026" : "");
      showBusy(driverBusy ? busyLabel("restore", 0, 0) : null);
      update();
    }
  }
  async function performBranch(ordinal, command) {
    if (replayActive || driverBusy) return;
    clearUndo();
    const id = model.branch(ordinal, command);
    if (id === null) return;
    currentLine = id;
    update();
    await driveFreshBoot(id, prefixSteps(id), [{ command, key: `${id}:0` }]);
  }
  async function visitLine(lineId) {
    const plan = visitPlan(lineId);
    return driveFreshBoot(lineId, plan.replay, plan.live);
  }
  async function selectLine(lineId) {
    if (replayActive || driverBusy || lineId === model.activeLine) return;
    if (!model.activateLine(lineId)) return;
    clearUndo();
    currentLine = lineId;
    update();
    await visitLine(lineId);
  }
  async function stepFailure(delta) {
    if (replayActive || driverBusy) return;
    const stops = filterStops(failureStopsOf(runState), failNav.query);
    const index = stepIndex(stops.length, failNav.index, delta);
    if (index === void 0) return;
    failNav.index = index;
    const stop = stops[index];
    postRunSnapshot();
    if (stop.kind === "derived") return;
    await visitFailure({ lineId: stop.lineId, ...stop.cardId !== void 0 ? { cardId: stop.cardId } : {} });
  }
  async function visitFailure(target) {
    if (replayActive || driverBusy) return;
    const { lineId, cardId } = target;
    cards.showTab(tabAfterLinePick());
    if (lineId !== model.activeLine) {
      await selectLine(lineId);
      if (model.activeLine !== lineId) return;
    }
    if (cardId !== void 0 && cards.scrollToCard(cardId)) return;
    cards.scrollToLineTop(lineId);
  }
  async function performDeleteBranch(lineId) {
    if (replayActive || driverBusy) return;
    const result = model.deleteBranch(lineId);
    if (result === null) return;
    clearUndo();
    currentLine = model.activeLine;
    update();
    if (result.wasActive) {
      await driveFreshBoot(result.parentLine, pathSteps(result.parentLine), []);
    }
  }
  async function performTailCut(ordinal) {
    if (replayActive || driverBusy) return;
    const result = model.tailCut(ordinal);
    if (result === null) return;
    clearUndo();
    currentLine = model.activeLine;
    update();
    await driveFreshBoot(model.activeLine, pathSteps(model.activeLine), []);
  }
  async function replayTree(activeTarget) {
    driverBusy = true;
    replayActive = true;
    setInputHeld(true, "restoring session\u2026");
    showBusy(busyLabel("restore", 0, 0));
    try {
      currentLine = model.mainLine;
      model.activateLine(model.mainLine);
      if (!model.hasOpening) await awaitNextTurn(15e3);
      let intact = true;
      const mainCommands = model.ownCommandsOf(model.mainLine);
      for (const [index, command] of mainCommands.entries()) {
        showBusy(busyLabel("restore", index, mainCommands.length));
        if (storyEnded) {
          trace(`main line: ended after ${index} of ${mainCommands.length} command(s)`);
          intact = false;
          break;
        }
        armedOutcomeKey = `${model.mainLine}:${index}`;
        typeCommand(command);
        const landed = await awaitNextTurn(15e3);
        armedOutcomeKey = null;
        if (!landed) {
          trace(`main line: "${command}" never landed (${index} of ${mainCommands.length})`);
          intact = false;
          break;
        }
      }
      trace(`main line: replayed ${mainCommands.length} command(s), intact=${intact}`);
      replayActive = false;
      if (intact && model.lineIds().includes(activeTarget) && activeTarget !== currentLine) {
        model.activateLine(activeTarget);
        await visitLine(activeTarget);
      }
    } finally {
      replayActive = false;
      driverBusy = false;
      armedOutcomeKey = null;
      setInputHeld(false);
      showBusy(null);
      update();
    }
  }
  var surfaceWindow, bootSession, storyId, seed, policy, model, records, bootCaptures, bootRecordOrdinal, regionByRoom, collapsedRegions, currentBuild, currentLine, dialogOutcomes, dropBeforeFence, expectDriverFence, suppressDelivery, replayActive, driverBusy, armedOutcomeKey, documentWriteLocked, lastTreeFiles, storyEnded, platformPrompt, undoStack, UNDO_DEPTH, outline, cards, runState, failNav, runSnapshots, pendingLock, lastStoredRun, pendingDialogOutcome, lastDeliveredOrdinal, turns, fenceWaiters, awaitNextTurn, awaitFence, queued2, loadedDocument, admission;
  var init_main = __esm({
    "tools/ide/web/testing-surface/src/main.ts"() {
      "use strict";
      init_auto_assertion();
      init_host_bridge();
      init_ending();
      init_visit();
      init_line_verdict();
      init_outline();
      init_failures();
      init_outline_view();
      init_boot_document();
      init_feed_record();
      init_cards();
      init_character();
      init_scene();
      init_compose();
      init_model();
      init_tree_document();
      init_picker();
      init_lock();
      init_lock_sheet();
      init_rename_emitted();
      init_run();
      init_run_snapshot();
      init_staleness();
      init_tabs();
      init_turn_pacer();
      init_busy();
      surfaceWindow = window;
      bootSession = surfaceWindow.__SHARPEE_TESTING_SESSION__;
      storyId = bootSession?.story ?? "story";
      seed = bootSession?.seed ?? 42;
      policy = bootSession?.policy ?? DEFAULT_AUTO_ASSERTION_POLICY;
      model = new TreeSessionModel(storyId, seed);
      records = /* @__PURE__ */ new Map();
      regionByRoom = bootSession?.regions ?? {};
      collapsedRegions = new Set(bootSession?.view?.collapsed ?? []);
      currentBuild = bootSession?.build;
      currentLine = model.mainLine;
      dialogOutcomes = /* @__PURE__ */ new Map();
      dropBeforeFence = false;
      expectDriverFence = false;
      suppressDelivery = false;
      replayActive = false;
      driverBusy = false;
      armedOutcomeKey = null;
      documentWriteLocked = false;
      lastTreeFiles = {};
      storyEnded = false;
      platformPrompt = { label: ">", placeholder: "" };
      undoStack = [];
      UNDO_DEPTH = 100;
      outline = new OutlineView({
        // Picking a line in Lines shows its cards (ADR-411 D3): the Cards tab comes
        // forward, and the line is visited unless it is the one already in view.
        onSelectLine(lineId) {
          if (replayActive || driverBusy) return;
          cards.showTab(tabAfterLinePick());
          void selectLine(lineId);
        }
      });
      document.addEventListener("ts-outline-toggle", () => renderOutline());
      cards = new CardsView(model, {
        onTailCut(ordinal) {
          void performTailCut(ordinal);
        },
        onDeleteBranch(lineId) {
          void performDeleteBranch(lineId);
        },
        onAddContains(ordinal, text3) {
          pushUndo();
          if (model.addContains(ordinal, text3)) update();
        },
        onNotContains(ordinal, text3) {
          pushUndo();
          if (model.addNotContains(ordinal, text3)) update();
        },
        onToggleExact(ordinal) {
          pushUndo();
          const exact = model.claimsOf(ordinal)?.exact;
          if (exact !== void 0) {
            model.setExact(ordinal, null);
          } else {
            const output = records.get(ordinal)?.output ?? "";
            model.setExact(ordinal, output.replace(/\s+$/, "").split("\n"));
          }
          update();
        },
        onStatePicker(ordinal, anchor) {
          const entities = recordBehind(ordinal)?.world?.entities ?? [];
          const facts = entities.map((entity) => ({
            label: `${entity.name} \u2014 ${entity.location.name}`,
            expression: `${entity.token}.location = ${entity.location.token}`,
            kind: entity.kind === "npc" ? "NPC locations" : "item locations"
          }));
          showStatePicker(anchor, facts, (fact) => {
            pushUndo();
            if (model.addState(ordinal, fact.expression)) update();
          });
        },
        onEventPicker(ordinal, anchor) {
          const events = recordBehind(ordinal)?.events ?? [];
          showListPicker(anchor, ordinal === 0 ? "events the opening emitted" : "events this turn emitted", events, (event) => {
            pushUndo();
            if (model.addEvent(ordinal, event)) update();
          });
        },
        onLock(ordinal, anchor) {
          if (replayActive || driverBusy || pendingLock !== void 0) return;
          const card = model.cardAt(ordinal);
          const cardId = card?.id;
          const lineId = cardId !== void 0 ? model.lineOfCard(cardId) : void 0;
          const turn = cardId !== void 0 ? turnOfCard(model.document, cardId) : void 0;
          if (card?.type !== "turn" || cardId === void 0 || lineId === void 0 || turn === void 0) {
            showNotice(anchor, "lock", "This card is not a typed turn on a saved line, so nothing can be locked here yet.");
            return;
          }
          update();
          pendingLock = { ordinal, anchor, cardId, step: { line: lineId, turn } };
          postToBridge2({ lock: { args: lockArgumentsOf(pendingLock.step) } });
        },
        onChannelPicker(ordinal, anchor) {
          const source = recordBehind(ordinal);
          const captures = source?.captures ?? [];
          const labels = captures.map((capture) => {
            const flat = proseTextLinesOf(capture.values).join(" ");
            const scalar = capture.values.length === 1 && typeof capture.values[0] !== "object" ? String(capture.values[0]) : null;
            if (scalar !== null) return `${capture.channel} \u2014 ${scalar}`;
            if (flat.length > 0) return `${capture.channel} \u2014 "${flat.slice(0, 40)}"`;
            const payload = capture.values.length === 1 ? capture.values[0] : void 0;
            if (payload !== null && typeof payload === "object" && !Array.isArray(payload)) {
              const summary = Object.entries(payload).filter(([, v]) => v !== void 0 && v !== null && v !== "").map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`).join(" \xB7 ");
              if (summary.length > 0) return `${capture.channel} \u2014 ${summary.slice(0, 60)}`;
            }
            return `${capture.channel} \u2014 (no content)`;
          });
          showListPicker(anchor, "channels this turn captured", labels, (_label, index) => {
            const capture = captures[index];
            if (!capture) return;
            const flat = proseTextLinesOf(capture.values).join(" ");
            const scalar = capture.values.length === 1 && (typeof capture.values[0] === "number" || typeof capture.values[0] === "boolean") ? String(capture.values[0]) : null;
            const claim = scalar !== null ? { id: capture.channel, is: scalar } : { id: capture.channel, contains: [flat.slice(0, 60)] };
            pushUndo();
            if (model.addChannel(ordinal, claim)) update();
          });
        },
        onBranch(ordinal, command) {
          void performBranch(ordinal, command);
        },
        onSelectLine(lineId) {
          void selectLine(lineId);
        },
        assertionLines: assertionLinesFor,
        characterExplain: characterExplainFor,
        onAssertCharacter(ordinal, fragments, channel) {
          pushUndo();
          if (model.addChannel(ordinal, { id: channel, contains: [...fragments] })) update();
        },
        onRemoveAssertion(del) {
          pushUndo();
          removeAssertion(del);
          update();
        },
        // Region grouping (David 2026-08-10): derived from the Story IR's map,
        // collapse state is D7 view ephemera — nothing touches the document.
        regionOf: (room) => room !== void 0 ? regionByRoom[room] : void 0,
        isRegionCollapsed: (key) => collapsedRegions.has(key),
        onToggleRegion(key) {
          if (collapsedRegions.has(key)) collapsedRegions.delete(key);
          else collapsedRegions.add(key);
          postState();
          cards.render();
        }
      });
      runState = createRunState();
      failNav = { index: void 0, only: false, query: "" };
      runSnapshots = new RunSnapshotOutbox(
        runSnapshot,
        (text3) => postToHost("testingSurface", `{"${RUN_LOG_POST}":${text3}}`),
        (work) => queueMicrotask(work)
      );
      pendingDialogOutcome = null;
      turns = new TurnPacer();
      fenceWaiters = [];
      awaitNextTurn = (timeoutMs) => turns.next(timeoutMs);
      awaitFence = (timeoutMs) => new Promise((resolve) => {
        const timer = setTimeout(() => resolve(false), timeoutMs);
        fenceWaiters.push(() => {
          clearTimeout(timer);
          resolve(true);
        });
      });
      queued2 = surfaceWindow.__sharpeeTestingSurface?.q ?? [];
      surfaceWindow.__sharpeeTestingSurface = {
        deliver,
        runLine: deliverRunLine,
        runExit: deliverRunExit,
        runStart: deliverRunStart,
        buildChanged: deliverBuildChanged,
        lockResult: deliverLockResult,
        run: startRun,
        resetRun: clearRun,
        logGesture: deliverLogGesture,
        renameEmitted
      };
      cards.ensureLayout();
      attachOutline();
      installDialogHooks();
      document.addEventListener("keydown", (event) => {
        if (!(event.metaKey || event.ctrlKey) || event.key !== "z" || event.shiftKey) return;
        const target = event.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        event.preventDefault();
        performUndo();
      });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "F8" || event.metaKey || event.ctrlKey || event.altKey) return;
        const target = event.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        event.preventDefault();
        void stepFailure(event.shiftKey ? -1 : 1);
      });
      loadedDocument = false;
      admission = admitBootDocument(bootSession?.tree, seed);
      lastTreeFiles = { ...bootSession?.tree ?? {} };
      if (admission.document) {
        model.load(admission.document);
        currentLine = model.mainLine;
        dialogOutcomes = new Map(bootSession?.view?.dialogs ?? []);
        loadedDocument = true;
        if (restoreRun(runState, bootSession?.view?.lastRun)) {
          lastStoredRun = storedRunOf(runState);
          evaluateStaleness2();
        }
      }
      if (admission.writeLocked) documentWriteLocked = true;
      if (admission.notice) cards.setNotice(admission.notice);
      watchPrompt();
      for (const record of queued2) deliver(record);
      cards.render();
      renderRun();
      if (loadedDocument && model.document.cards.length > 0) {
        const active = bootSession?.view?.active;
        void replayTree(typeof active === "string" ? active : model.mainLine);
      }
    }
  });

  // tools/ide/web/testing-surface/src/boot-mode.ts
  var TEST_RUN_LOG_FLAG = "__SHARPEE_TEST_RUN_LOG__";
  function bootModeOf(globals) {
    return globals[TEST_RUN_LOG_FLAG] === true ? "test-run-log" : "testing-page";
  }

  // tools/ide/web/testing-surface/src/entry.ts
  if (bootModeOf(window) === "test-run-log") {
    void Promise.resolve().then(() => (init_log_main(), log_main_exports));
  } else {
    void Promise.resolve().then(() => (init_main(), main_exports));
  }
})();
