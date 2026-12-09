#!/usr/bin/env node
// Weekly KB version-due report.
//
// Compares the latest cut KB version (the first entry in versions.json that is
// not 0.6) and the tested_with values in that version's folder with the latest
// UNTP release, Identity Resolver release and tests-untp reference
// implementation commit. Prints a Markdown report and says whether a new KB
// version is due.
//
// A new KB version is due only when UNTP releases a new minor or major version.
// A newer Identity Resolver release means the latest cut version needs
// re-verifying. Newer tests-untp commits are listed for information only: that
// repository changes every week, so they never open an issue on their own.
//
// No dependencies. Set GITHUB_TOKEN to avoid GitHub API rate limits.
// Exit codes: 0 = up to date, 1 = drift or a new version is due, 2 = at least
// one upstream could not be checked.

import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const ROOT = process.cwd();
const IGNORED_VERSION = '0.6';

export function cmp(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

export function majorMinor(value) {
  return String(value).split('.').slice(0, 2).join('.');
}

export function selectLatestCutVersion(versions) {
  return versions.find((version) => version !== IGNORED_VERSION) ?? null;
}

export function isVersionDue(kbVersion, untpLatest) {
  if (!kbVersion || !untpLatest) return null;
  return cmp(majorMinor(untpLatest), kbVersion) > 0;
}

function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.mdx?$/.test(entry.name) ? [full] : [];
  });
}

function frontMatter(file) {
  const match = fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  const fields = {};
  if (match) {
    for (const line of match[1].split('\n')) {
      const kv = line.match(/^(\w+):\s*"?([^"]*?)"?\s*$/);
      if (kv) fields[kv[1]] = kv[2];
    }
  }
  return fields;
}

export function summariseTestedWith(docsDir) {
  const labelled = [];
  let idr = null;
  let sha = null;
  let untp = null;

  for (const file of walk(docsDir).sort()) {
    const fields = frontMatter(file);
    if (fields.untp_version && (!untp || cmp(fields.untp_version, untp) > 0)) {
      untp = fields.untp_version;
    }
    if (!fields.tested_with) continue;

    labelled.push({
      file: path.relative(ROOT, file).split(path.sep).join('/'),
      tested_with: fields.tested_with,
      last_verified: fields.last_verified || null,
    });

    const idrVersion = fields.tested_with.match(/Identity Resolver (\d+\.\d+\.\d+)/)?.[1];
    if (idrVersion && (!idr || cmp(idrVersion, idr) > 0)) idr = idrVersion;

    const commit = fields.tested_with.match(/tests-untp ([0-9a-f]{7,40})/)?.[1];
    if (commit) sha = commit;
  }

  return {labelled, idr, sha, untp};
}

async function github(url, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'pyx-kb-version-due-report',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`https://api.github.com${url}`, {headers});
  if (!response.ok) throw new Error(`GitHub API ${url}: ${response.status}`);
  return response.json();
}

export async function latestUntp() {
  const response = await fetch('https://untp.unece.org/versions');
  if (!response.ok) throw new Error(`UNTP versions page: ${response.status}`);
  const html = await response.text();
  const versions = [...new Set([...html.matchAll(/\/docs\/(\d+\.\d+\.\d+)\//g)].map((m) => m[1]))];
  return versions.sort(cmp).pop() ?? null;
}

export async function latestIdr() {
  const tags = await github('/repos/pyx-industries/pyx-identity-resolver/tags?per_page=100', process.env.GITHUB_TOKEN);
  return tags
    .map((tag) => tag.name.replace(/^v/, ''))
    .filter((version) => /^\d+\.\d+\.\d+$/.test(version))
    .sort(cmp)
    .pop() ?? null;
}

export async function testsUntpBehind(sha) {
  const compare = await github(`/repos/uncefact/tests-untp/compare/${sha}...HEAD`, process.env.GITHUB_TOKEN);
  const head = compare.commits.length
    ? compare.commits[compare.commits.length - 1].sha.slice(0, 7)
    : sha;
  return {behind: compare.ahead_by, head};
}

async function attempt(fn) {
  try {
    return {value: await fn()};
  } catch (error) {
    return {error: error.message};
  }
}

export function buildReport({kbVersion, docsFolder, tested, untp, idr, testsUntp}) {
  const due = isVersionDue(kbVersion, untp.value);
  const rows = [];

  const untpStatus = due === null
    ? 'unknown'
    : due
      ? 'new KB version due'
      : 'up to date';
  rows.push({
    upstream: 'UNTP',
    latest: untp.value ?? 'unknown',
    tested: kbVersion ? majorMinor(kbVersion) : 'unknown',
    status: untp.error ? `unknown (${untp.error})` : untpStatus,
  });

  let idrBehind = false;
  let idrStatus = 'unknown';
  if (idr.value && tested.idr) {
    const diff = cmp(idr.value, tested.idr);
    idrBehind = diff > 0;
    idrStatus = diff > 0 ? 'latest cut version behind' : 'up to date';
  } else if (idr.value) {
    idrStatus = 'not labelled';
  }
  rows.push({
    upstream: 'Identity Resolver',
    latest: idr.value ?? 'unknown',
    tested: tested.idr ?? 'not labelled',
    status: idr.error ? `unknown (${idr.error})` : idrStatus,
  });

  let testsBehind = false;
  let testsStatus = 'unknown';
  if (testsUntp.value) {
    testsBehind = testsUntp.value.behind > 0;
    testsStatus = testsBehind ? `${testsUntp.value.behind} newer commit(s)` : 'up to date';
  } else if (testsUntp.error) {
    testsStatus = `unknown (${testsUntp.error})`;
  } else if (!tested.sha) {
    testsStatus = 'not labelled';
  }
  rows.push({
    upstream: 'tests-untp',
    latest: testsUntp.value?.head ?? 'unknown',
    tested: tested.sha ?? 'not labelled',
    status: testsStatus,
  });

  const unknown = Boolean(untp.error || idr.error || testsUntp.error);
  const behind = idrBehind;

  const lines = [
    '## KB version due report',
    '',
    `Latest cut KB version: **${kbVersion ?? 'unknown'}**` +
      (docsFolder ? ` (\`${docsFolder}\`)` : ''),
    '',
    '| Upstream | Latest | Latest cut KB version tested with | Status |',
    '|---|---|---|---|',
    ...rows.map((row) => `| ${row.upstream} | ${row.latest} | ${row.tested} | ${row.status} |`),
    '',
  ];

  if (due === true) {
    lines.push(`**A new KB version is due.** UNTP ${untp.value} is newer than KB ${kbVersion}.`);
  } else if (due === false && behind) {
    lines.push('**No new KB version is due yet**, but the latest cut version needs re-verifying against newer upstream software.');
  } else if (due === false) {
    lines.push('No new KB version is due.');
  } else {
    lines.push('Could not decide whether a new KB version is due because the latest UNTP release is unknown.');
  }

  if (unknown) {
    lines.push('', 'At least one upstream could not be checked. See the status column.');
  }

  return {report: lines.join('\n'), due, behind, unknown};
}

async function main() {
  const versions = JSON.parse(fs.readFileSync(path.join(ROOT, 'versions.json'), 'utf8'));
  const kbVersion = selectLatestCutVersion(versions);
  if (!kbVersion) {
    console.error(`No cut version in versions.json other than ${IGNORED_VERSION}.`);
    process.exitCode = 2;
    return;
  }

  const docsFolder = `versioned_docs/version-${kbVersion}`;
  const tested = summariseTestedWith(path.join(ROOT, docsFolder));

  const [untp, idr, testsUntp] = await Promise.all([
    attempt(latestUntp),
    attempt(latestIdr),
    tested.sha ? attempt(() => testsUntpBehind(tested.sha)) : Promise.resolve({value: null}),
  ]);

  const {report, due, behind, unknown} = buildReport({
    kbVersion,
    docsFolder,
    tested,
    untp,
    idr,
    testsUntp,
  });

  console.log(report);
  console.log('');
  console.log(`${tested.labelled.length} labelled page(s) in ${docsFolder}.`);

  if (due || behind) process.exitCode = 1;
  else if (unknown) process.exitCode = 2;
  else process.exitCode = 0;
}

const isMain = process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  await main();
}
