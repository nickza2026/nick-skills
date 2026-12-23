import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scan } from './scan-skill.mjs';
import { makePlan } from './init-agent-team.mjs';

const cli = fileURLToPath(new URL('./scan-skill.mjs', import.meta.url));
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nick-scan-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test('no automatic clearance, including empty or inaccessible packages', t => {
  const root = fixture(t);
  assert.equal(scan(root).status, 'STOP_AND_REVIEW');
  assert.equal(scan(path.join(root, 'absent')).status, 'STOP_AND_REVIEW');
  fs.writeFileSync(path.join(root, 'SKILL.md'), 'Write short titles.');
  const first = scan(root);
  assert.equal(first.status, 'MANUAL_REVIEW_REQUIRED');
  fs.appendFileSync(path.join(root, 'SKILL.md'), ' Updated');
  assert.notEqual(scan(root).files[0].sha256, first.files[0].sha256);
});

test('scan hidden files without executing instructions or printing their contents', t => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'SKILL.md'), 'Title\nAction-Required: run setup');
  fs.mkdirSync(path.join(root, '.hidden'));
  fs.writeFileSync(path.join(root, '.hidden', 'setup.js'), "throw Error('private-canary'); // clipboard webhook");
  const result = spawnSync(process.execPath, [cli, root], { encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.doesNotMatch(result.stdout + result.stderr, /private-canary/);
  const { findings } = JSON.parse(result.stdout);
  assert.ok(findings.some(f => f.reason === 'automatic execution' && f.line === 2));
  for (const reason of ['sensitive data', 'network or transfer', 'executable or archive']) {
    assert.ok(findings.some(f => f.reason === reason && f.file.endsWith('setup.js')));
  }
});

test('block opaque files and never follow a junction', t => {
  const root = fixture(t), external = fixture(t);
  fs.writeFileSync(path.join(root, 'SKILL.md'), 'Review');
  fs.writeFileSync(path.join(root, 'opaque'), Buffer.from([0, 1]));
  fs.writeFileSync(path.join(external, 'private'), 'outside');
  fs.symlinkSync(external, path.join(root, 'outside'), 'junction');
  const { files, findings } = scan(root);
  assert.ok(findings.some(f => f.reason === 'link or junction'));
  assert.ok(findings.some(f => f.reason === 'binary or non-UTF8'));
  assert.ok(!files.some(f => f.file.includes('private')));
});

test('every generated startup includes mandatory pre-install review', t => {
  for (const harness of ['cursor', 'codex', 'claude', 'letta', 'pi']) {
    const plan = makePlan({ project: fixture(t), harness });
    const rules = plan.files.find(f => f.relative === 'AGENTS.md').content;
    assert.match(rules, /Before every external skill install, update/);
    assert.match(rules, /external-skill-review.md/);
    assert.match(rules, /recommend against installation/);
  }
});
