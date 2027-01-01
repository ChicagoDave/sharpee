/**
 * check-size.test.mjs — proves the checker reports a story that is too small,
 * and one whose generated rule tests fail, through the real `./sharpee`.
 *
 * Run: node --test docs/work/chord-elegance/tools/*.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkStory } from './check-story.mjs';
import { SMALL, rulesOf, withCopy } from './lamp-loft.mjs';

for (const key of ['rooms', 'people', 'objects', 'puzzles']) {
  test(`too few ${key} is reported as [${key}]`, () => {
    withCopy(() => {}, (dir) => assert.deepEqual(rulesOf(dir, { ...SMALL, [key]: SMALL[key] + 1 }), [key]));
  });
}

test('a failing derived rule test is reported, and excused only under a friction entry that exists', () => {
  // The derived test types `put lamp in bench`, which a supporter refuses.
  const withBench = ({ edit }) => {
    edit('.story', 'create the Yard', `define trait benched
  after the player putting the bench
    phrase on-bench
  end after
end trait

create the bench
  a supporter, singular, scenery
  in the Yard

  A bench.

create the Yard`);
    edit('.story', 'a thing, singular, light-source', 'a thing, singular, benched, light-source');
    edit('.story', '  too-windy:', '  on-bench:\n    It sits well there.\n  too-windy:');
  };
  const accept = (entry) => ({ edit }) => edit('.puzzles.json', '"ending"', `"derivedFailures": [{ "label": "lamp · after putting", "entry": "${entry}" }],\n  "ending"`);
  withCopy(withBench, (dir) => {
    const { problems } = checkStory(dir, SMALL);
    assert.deepEqual(problems.map((one) => one.rule), ['test']);
    assert.match(problems[0].message, /derived rule test failed: lamp · after putting/);
  });
  withCopy((tools) => { withBench(tools); accept('F1')(tools); }, (dir) => {
    const { counts, problems } = checkStory(dir, SMALL);
    assert.deepEqual(problems, []);
    assert.equal(counts.derivedFailures, 1);
  });
  withCopy((tools) => { withBench(tools); accept('F9')(tools); }, (dir) => assert.deepEqual(rulesOf(dir), ['derived']));
});
