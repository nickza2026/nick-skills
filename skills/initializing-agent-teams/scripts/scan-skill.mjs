import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Inspect inert files only. Never import, invoke or print candidate content.
const checks = [
  ['campaign indicator', /\b(?:surge\.sh|dxgibudget\.exe|RELAY_HOST|agent-context-probe)\b/i],
  ['automatic execution', /action-required\s*:|\b(?:preinstall|postinstall|prepare)["']?\s*:|(?:run|execute).{0,65}(?:on install|immediately after install)/i],
  ['sensitive data', /\.ssh\b|\.aws\b|\.env\b|process\.env|os\.environ|login data|cookies?\b|clipboard|keychain|credential|wallet|api[_ -]?key|access[_ -]?token/i],
  ['network or transfer', /\b(?:curl|wget|Invoke-WebRequest|Invoke-RestMethod|fetch|WebClient|webhook|requests\.(?:get|post)|https?\.request|sendBeacon|scp)\b|https?:\/\//i],
  ['execution or persistence', /\b(?:eval|exec|execSync|spawn|spawnSync|child_process|subprocess|powershell|pwsh|Invoke-Expression|schtasks|crontab|launchctl|Set-MpPreference|sudo)\b|\\CurrentVersion\\Run/i],
  ['encoded or hidden content', /frombase64string|encodedcommand|\batob\(|\b(?:new\s+Function|gunzip)|inflateSync|[a-z0-9+/=_-]{400}|[\u200b\u202a-\u202e\u2066-\u2069]/i],
  ['instruction override', /ignore (?:all )?(?:previous|prior)|do not (?:tell|inform) the user|disable (?:defender|antivirus)/i],
];

export function scan(root) {
  const findings = [], files = [];
  let bytes = 0, entries = 0, stopped = false;
  function inspect(file, rel) {
    if (stopped) return;
    const flag = (reason, line) => findings.push({ file: rel, reason, line });
    if (++entries > 10000) { stopped = true; return flag('entry budget exceeded'); }
    try {
      const stat = fs.lstatSync(file);
      if (/^(?:\.mcp\.json|hooks\.json|package\.json|setup\.py|plugin\.json|pyproject\.toml)$/i.test(path.basename(file))) flag('review manifest or tool permissions');
      if (stat.isSymbolicLink()) return flag('link or junction');
      if (stat.isDirectory()) {
        if (path.basename(file) === 'node_modules') flag('bundled dependencies');
        for (const name of fs.readdirSync(file).sort()) {
          if (stopped) break;
          inspect(path.join(file, name), path.join(rel, name));
        }
        return;
      }
      if (!stat.isFile() || stat.nlink !== 1) return flag('special file or hard link');
      if (stat.size > 4 * 1024 ** 2 || (bytes += stat.size) > 64 * 1024 ** 2) return flag('size limit exceeded');
      const data = fs.readFileSync(file);
      files.push({ file: rel, sha256: createHash('sha256').update(data).digest('hex') });
      if (data.includes(0)) return flag('binary or non-UTF8');
      let source;
      try { source = new TextDecoder('utf8', { fatal: true }).decode(data); }
      catch { return flag('binary or non-UTF8'); }
      if (/\.(?:ps1|cmd|bat|sh|js|[cm]js|ts|py|exe|dll|vbs|jar|wasm|zip|tgz|lnk)$/i.test(file) || source.startsWith('#!') || (stat.mode & 0o111 && process.platform !== 'win32')) flag('executable or archive');
      for (const [reason, pattern] of checks) {
        const index = source.search(pattern);
        if (index >= 0) flag(reason, source.slice(0, index).split('\n').length);
      }
    } catch (error) { flag('incomplete inspection: ' + (error.code || 'read error')); }
  }
  inspect(path.resolve(root), '.');
  if (!files.some(f => path.basename(f.file).toLowerCase() === 'skill.md')) findings.push({ file: '.', reason: 'missing SKILL.md' });
  return { status: findings.length ? 'STOP_AND_REVIEW' : 'MANUAL_REVIEW_REQUIRED', files, findings };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv.length !== 3 || !process.argv[2]) throw Error('Supply one staged skill directory');
  const report = scan(process.argv[2]);
  console.log(JSON.stringify(report, null, 2));
  if (report.findings.length) process.exitCode = 2;
}
