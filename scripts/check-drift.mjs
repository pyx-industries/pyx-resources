#!/usr/bin/env node
// Weekly KB drift check. Compares the versions each page says it was written
// or tested for (front matter: untp_version, tested_with) with the latest
// upstream releases, and prints a Markdown report. Exit code 1 = drift found.
// No dependencies. Set GITHUB_TOKEN to avoid GitHub API rate limits.
import fs from 'node:fs';
import path from 'node:path';

const DOCS = 'docs';
const gh = async (url) => {
  const headers = {Accept: 'application/vnd.github+json', 'User-Agent': 'pyx-kb-drift-check'};
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${url}`, {headers});
  if (!res.ok) throw new Error(`GitHub API ${url}: ${res.status}`);
  return res.json();
};
const cmp = (a, b) => {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
};

async function latestUntp() {
  // The spec site lists released versions as /docs/X.Y.Z/ links.
  const html = await (await fetch('https://untp.unece.org/versions')).text();
  const versions = [...new Set([...html.matchAll(/\/docs\/(\d+\.\d+\.\d+)\//g)].map((m) => m[1]))];
  return versions.sort(cmp).pop();
}
async function latestIdr() {
  const tags = await gh('/repos/pyx-industries/pyx-identity-resolver/tags?per_page=100');
  return tags.map((t) => t.name.replace(/^v/, '')).filter((v) => /^\d+\.\d+\.\d+$/.test(v)).sort(cmp).pop();
}
async function testsUntpBehind(sha) {
  const c = await gh(`/repos/uncefact/tests-untp/compare/${sha}...HEAD`);
  return {behind: c.ahead_by, head: c.commits.length ? c.commits[c.commits.length - 1].sha.slice(0, 7) : sha};
}

function pages(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return pages(p);
    return /\.mdx?$/.test(e.name) ? [p] : [];
  });
}
function frontMatter(file) {
  const m = fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  if (m) for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*"?([^"]*)"?\s*$/);
    if (kv) fm[kv[1]] = kv[2];
  }
  return fm;
}

const [untp, idr] = await Promise.all([latestUntp(), latestIdr()]);
const shaCache = {};
const rows = [];
let unlabelled = 0;
for (const file of pages(DOCS).sort()) {
  const fm = frontMatter(file);
  if (!fm.untp_version && !fm.tested_with) { unlabelled++; continue; }
  const notes = [];
  if (fm.untp_version && untp && cmp(fm.untp_version, untp) < 0) notes.push(`written for UNTP ${fm.untp_version}; latest is ${untp}`);
  const idrV = (fm.tested_with || '').match(/Identity Resolver (\d+\.\d+\.\d+)/)?.[1];
  if (idrV && idr && cmp(idrV, idr) < 0) notes.push(`tested with Identity Resolver ${idrV}; latest tag is ${idr}`);
  const sha = (fm.tested_with || '').match(/tests-untp ([0-9a-f]{7,40})/)?.[1];
  if (sha) {
    shaCache[sha] ??= await testsUntpBehind(sha);
    const {behind, head} = shaCache[sha];
    if (behind > 0) notes.push(`tests-untp has ${behind} newer commits (now ${head})`);
  }
  rows.push({file, verified: fm.last_verified || '-', notes});
}

const drift = rows.filter((r) => r.notes.length);
const out = [
  `Latest upstream: UNTP ${untp ?? 'unknown'}, Identity Resolver ${idr ?? 'unknown'}.`,
  '',
  drift.length ? '| Page | Last verified | What changed upstream |\n|---|---|---|' : 'Every labelled page matches the latest upstream versions.',
  ...drift.map((r) => `| \`${r.file}\` | ${r.verified} | ${r.notes.join('; ')} |`),
  '',
  `${rows.length} labelled pages checked; ${unlabelled} pages have no version label.`,
].join('\n');
console.log(out);
process.exit(drift.length ? 1 : 0);
