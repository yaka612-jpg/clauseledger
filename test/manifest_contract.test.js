import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestText = fs.readFileSync(path.join(ROOT, 'manifest.yml'), 'utf8');
const indexSrc = fs.readFileSync(path.join(ROOT, 'src/index.js'), 'utf8');

test('manifest.yml enforces Runs on Atlassian zero external egress', () => {
  assert.ok(!/\bexternal\s*:/i.test(manifestText), 'manifest.yml must not declare external egress permissions');
  assert.ok(!/\bfetch\s*:/i.test(manifestText), 'manifest.yml must not declare external fetch permissions');

  const srcFiles = ['src/index.js', 'src/services/clauseledger.js', 'src/lib/quant.js', 'src/lib/normalize.js', 'src/frontend/index.jsx'];
  for (const rel of srcFiles) {
    const body = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bfetch\s*\(/.test(body), `${rel} must not invoke external fetch()`);
  }
});

test('manifest.yml uses nodejs24.x runtime and avoids licensing installation-link trap', () => {
  assert.match(manifestText, /name:\s*nodejs24\.x/);
  assert.ok(!/\blicensing\s*:/i.test(manifestText), 'licensing must stay disabled so direct Forge installation links work for judges');
});

test('manifest.yml trigger includes ignoreSelf: true to prevent event loops', () => {
  assert.match(manifestText, /avi:jira:updated:issue/);
  assert.match(manifestText, /ignoreSelf:\s*true/);
  assert.match(indexSrc, /export async function onIssueEvent/);
});

test('every rovo:agent action and rovo:mcp tool maps to a GET action and exported handler', () => {
  const expected = [
    ['audit-vendor-renewal', 'auditVendorRenewal'],
    ['calculate-sla-rebate', 'calculateSlaRebate'],
    ['list-renewal-traps', 'listRenewalTraps'],
    ['trace-vendor-graph', 'traceVendorGraph']
  ];
  for (const [actionKey, fnName] of expected) {
    assert.ok(manifestText.includes(`- ${actionKey}`), `Missing ${actionKey} in rovo:agent/rovo:mcp`);
    assert.ok(manifestText.includes(`key: ${actionKey}`), `Missing action definition for ${actionKey}`);
    assert.ok(manifestText.includes(`key: ${fnName}`), `Missing function definition for ${fnName}`);
    assert.ok(indexSrc.includes(`export async function ${fnName}`), `Missing exported handler ${fnName} in src/index.js`);
  }
  assert.match(manifestText, /rovo:agent:/);
  assert.match(manifestText, /rovo:mcp:/);
  assert.match(manifestText, /read:graph:issue:jira/);
  assert.match(manifestText, /read:graph:page:confluence/);
  assert.match(manifestText, /read:graph:user:atlassian/);
});
