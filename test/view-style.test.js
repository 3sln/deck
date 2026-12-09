import {expect, test} from 'bun:test';
import {Window} from 'happy-dom';
import {viewerStyles} from '../src/view-style.js';

const window = new Window();
const sheet = new window.CSSStyleSheet();
sheet.replaceSync(viewerStyles);

function rule(selector, condition) {
  const rules = condition
    ? [...sheet.cssRules]
        .filter(entry => entry.conditionText === condition)
        .flatMap(entry => [...entry.cssRules])
    : [...sheet.cssRules];
  const found = rules.find(entry => entry.selectorText === selector);
  if (!found) throw new Error(`No rule for ${selector}${condition ? ` in ${condition}` : ''}`);
  return found.style;
}

test('prose breaks anywhere, but a table column is never narrower than its longest word', () => {
  expect(rule('.deck-viewer .deck-content').overflowWrap).toBe('anywhere');
  expect(rule('.deck-viewer .deck-content :is(th, td)').overflowWrap).toBe('break-word');
  expect(
    rule('.deck-viewer .deck-content :is(th, td):first-child > code:only-child').whiteSpace,
  ).toBe('nowrap');
});

test('a table stays scrollable when it cannot fit', () => {
  const table = rule('.deck-viewer .deck-content table');
  expect(table.display).toBe('block');
  expect(table.overflowX).toBe('auto');
  expect(table.maxWidth).toBe('100%');
});

test('beside the sidebar, the reading pane runs to the far edge and centres its column', () => {
  const wide = '(width > 49rem)';
  const workspace = rule('.deck-viewer .deck-workspace.has-selection', wide);
  expect(workspace.maxWidth).toBe('none');
  expect(workspace.padding).toMatch(/^0(px)? 0(px)? 0(px)? /);
  const panes = rule('.deck-viewer .has-selection > :is(.deck-sidebar, .deck-detail)', wide);
  expect(panes.overflowY).toBe('auto');
  const column = rule('.deck-viewer .has-selection .deck-detail-column', wide);
  expect(column.getPropertyValue('margin-inline')).toBe('auto');
  expect(column.maxWidth).toBe(rule('.deck-viewer .deck-content').maxWidth);
});
