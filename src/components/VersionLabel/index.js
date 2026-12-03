import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

// Shows what a page applies to, from these optional front matter fields:
//   untp_version:  UNTP version the page was written for, e.g. "0.7.0"
//   tested_with:   software the steps were run against, e.g. "tests-untp 36df5a0, Identity Resolver 4.0.1"
//   last_verified: date the steps were last run end to end, e.g. 2026-12-03
// Pages without these fields show nothing. The latest UNTP release is set in
// docusaurus.config.js (customFields.untpLatest).
function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-AU', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
}

export default function VersionLabel({frontMatter}) {
  const {siteConfig} = useDocusaurusContext();
  const latest = siteConfig.customFields?.untpLatest;
  const untp = frontMatter.untp_version ? String(frontMatter.untp_version) : null;
  const tested = frontMatter.tested_with;
  const verified = frontMatter.last_verified;
  if (!untp && !tested) return null;

  const parts = [];
  if (tested) {
    parts.push(`Tested with ${tested}${untp ? ` (UNTP ${untp})` : ''}${verified ? ` on ${formatDate(verified)}` : ''}.`);
  } else {
    parts.push(`Written for UNTP ${untp}.`);
  }
  const outdated = untp && latest && untp !== String(latest);
  if (outdated) {
    parts.push(`The latest UNTP release is ${latest}, so some details may have changed.`);
  }
  return (
    <p className={`${styles.label} ${outdated ? styles.outdated : ''}`} data-untp-version={untp || undefined}>
      {parts.join(' ')}
    </p>
  );
}
