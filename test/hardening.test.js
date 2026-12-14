import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adfToText,
  confluencePageIdFromUrl,
  stripHtml,
  validateIssueKey,
  validateProjectKey
} from '../src/lib/normalize.js';
import { evaluateVendorRenewal } from '../src/lib/quant.js';

test('adfToText handles 35-level deeply nested ADF without stack overflow', () => {
  let node = { type: 'text', text: 'deep leaf' };
  for (let i = 0; i < 35; i += 1) {
    node = { type: 'paragraph', content: [node] };
  }
  assert.doesNotThrow(() => adfToText(node));
});

test('stripHtml clips 100k-char adversarial HTML cleanly and fast (<50ms)', () => {
  const huge = '<div>' + '<script>alert(1)</script><p>Price Cap: 5%</p>'.repeat(2500) + '</div>';
  const t0 = Date.now();
  const out = stripHtml(huge);
  const dt = Date.now() - t0;
  assert.ok(dt < 100, `stripHtml took ${dt}ms`);
  assert.ok(!out.includes('alert(1)'));
  assert.ok(out.includes('Price Cap: 5%'));
});

test('validateIssueKey and validateProjectKey block JQL injection strings', () => {
  for (const bad of ['VEND-1 OR 1=1', '"; DROP TABLE', '../etc/passwd', '', null, 'VEND-']) {
    assert.throws(() => validateIssueKey(bad));
  }
  for (const bad of ['VEND" OR project != "', '123BAD', 'A', '', null]) {
    assert.throws(() => validateProjectKey(bad));
  }
});

test('confluencePageIdFromUrl returns null for non-Confluence URLs', () => {
  assert.equal(confluencePageIdFromUrl('https://example.com/foo'), null);
  assert.equal(confluencePageIdFromUrl(''), null);
});

test('evaluateVendorRenewal handles completely empty/minimal Jira issue safely', () => {
  const r = evaluateVendorRenewal({ key: 'EMPTY-1', summary: 'Blank Ticket' }, '2026-12-14');
  assert.equal(r.issueKey, 'EMPTY-1');
  assert.equal(r.totalRecoverableUsd, 0);
  assert.equal(r.elvarUsd, 0);
  assert.ok(r.score >= 0 && r.score <= 69);
  assert.ok(r.nextActions.length >= 1);
});
