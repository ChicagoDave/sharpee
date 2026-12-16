// Writes the signwriter story's seeded copies: whole copies of the story,
// each differing by the one change its obligation names (OB-93).
// Usage: node make-seeded.cjs <repo-root>
const fs = require('node:fs');
const path = require('node:path');

const root = process.argv[2];
if (!root) throw new Error('usage: node make-seeded.cjs <repo-root>');
const dir = path.join(root, 'test-stories', 'signwriter');
const story = fs.readFileSync(path.join(dir, 'signwriter.story'), 'utf8');

/** Replace exactly one occurrence of `from`, or fail. */
function swap(text, from, to) {
  const parts = text.split(from);
  if (parts.length !== 2) throw new Error(`expected exactly one "${from}", found ${parts.length - 1}`);
  return parts.join(to);
}

const BLOCK_END = '  chalk-hand\nend classes\n';
const copies = {
  'signwriter-unregistered.story': swap(story, 'You would need [em:the brush] for that.', 'You would need [emph:new] for that.'),
  'signwriter-prose-bracket.story': swap(story, '\\[Aside: closed Mondays\\]', '[Aside: closed Mondays]'),
  'signwriter-full-class.story': swap(story, 'You would need [em:the brush] for that.', 'You would need [sharpee-verbatim:kept  so] for that.'),
  'signwriter-block-spelling.story': swap(story, BLOCK_END, '  chalk-hand\n  ChalkHand\nend classes\n'),
  'signwriter-block-platform.story': swap(story, BLOCK_END, '  chalk-hand\n  em\nend classes\n'),
  'signwriter-block-repeat.story': swap(story, BLOCK_END, '  chalk-hand\n  gilt\nend classes\n'),
  'signwriter-block-prefix.story': swap(story, BLOCK_END, '  chalk-hand\n  sharpee-gilt\nend classes\n'),
  'signwriter-second-block.story': swap(story, BLOCK_END, BLOCK_END + '\ndefine browser classes\n  enamel\nend classes\n'),
  // A marker where nothing can fill it in (issue 943): a `present` phrase,
  // and a phrase set into a description.
  'signwriter-present-marker.story': swap(story, 'reading the price list [em:twice].', 'reading {the price list} [em:twice].'),
  'signwriter-description-marker.story': swap(story, '  The window is [strong:brighter].', '  {You} {see} the window is [strong:brighter].'),
};

fs.mkdirSync(path.join(dir, 'seeded'), { recursive: true });
for (const [name, text] of Object.entries(copies)) {
  fs.writeFileSync(path.join(dir, 'seeded', name), text, 'utf8');
  console.log(`wrote seeded/${name}`);
}
