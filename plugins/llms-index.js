// Publishes a machine-readable map of the Knowledge Base at build time:
//   /llms.txt         - an llms.txt index (https://llmstxt.org) of every page
//   /docs-index.json  - every page with its title, URL, section, description and
//                       version details (untp_version, tested_with, last_verified)
// No dependencies: it reads the latest cut version and git history directly.
// The latest cut version is the first entry in versions.json; docs/ is "Next"
// and is deliberately not indexed here.
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  if (m) for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*"?([^"]*?)"?\s*$/);
    if (kv) fm[kv[1]] = kv[2];
  }
  return fm;
}

function lastUpdated(siteDir, file) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {cwd: siteDir}).toString().trim() || null;
  } catch {
    return null;
  }
}

function sectionLabel(docsDir, relDir) {
  const cat = path.join(docsDir, relDir, '_category_.json');
  try {
    return JSON.parse(fs.readFileSync(cat, 'utf8')).label;
  } catch {
    return relDir || 'Overview';
  }
}

module.exports = function llmsIndex(context) {
  const {siteDir, siteConfig} = context;
  return {
    name: 'llms-index',
    async postBuild({outDir}) {
      const base = siteConfig.url.replace(/\/$/, '') + siteConfig.baseUrl.replace(/\/$/, '');
      const version = JSON.parse(fs.readFileSync(path.join(siteDir, 'versions.json'), 'utf8'))[0];
      const docsDir = path.join(siteDir, 'versioned_docs', `version-${version}`);
      const pages = walk(docsDir).sort().map((file) => {
        const rel = path.relative(docsDir, file);
        const text = fs.readFileSync(file, 'utf8');
        const fm = frontMatter(text);
        const title = fm.title || (text.match(/^# (.+)$/m) || [])[1] || rel;
        const route = '/docs/' + rel.replace(/\.mdx?$/, '').split(path.sep).join('/');
        return {
          title: title.trim(),
          url: base + route,
          version,
          section: sectionLabel(docsDir, path.dirname(rel) === '.' ? '' : path.dirname(rel)),
          description: fm.description || null,
          untp_version: fm.untp_version || null,
          tested_with: fm.tested_with || null,
          last_verified: fm.last_verified || null,
          last_updated: lastUpdated(siteDir, path.relative(siteDir, file)),
          source: `https://github.com/pyx-industries/pyx-resources/blob/main/${path.relative(siteDir, file).split(path.sep).join('/')}`,
        };
      });

      fs.writeFileSync(
        path.join(outDir, 'docs-index.json'),
        JSON.stringify({site: base, generated: new Date().toISOString(), version, pages}, null, 2),
      );

      const bySection = {};
      for (const p of pages) (bySection[p.section] ||= []).push(p);
      const lines = [
        `# ${siteConfig.title}`,
        '',
        `> ${siteConfig.tagline}. Pyx's guides to Trust Architecture and the UN Transparency Protocol (UNTP). ` +
          'The UNTP specification itself is at https://untp.unece.org/.',
        '',
        'Each page states the UNTP version it was written for or the software it was tested with, where that applies. ' +
          `Full details per page: ${base}/docs-index.json`,
        '',
      ];
      for (const [section, list] of Object.entries(bySection)) {
        lines.push(`## ${section}`, '');
        for (const p of list) {
          const extra = [p.description, p.tested_with && `tested with ${p.tested_with}`, p.untp_version && `UNTP ${p.untp_version}`]
            .filter(Boolean)
            .join('; ');
          lines.push(`- [${p.title}](${p.url})${extra ? `: ${extra}` : ''}`);
        }
        lines.push('');
      }
      fs.writeFileSync(path.join(outDir, 'llms.txt'), lines.join('\n'));
    },
  };
};
