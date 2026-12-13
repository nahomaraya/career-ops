#!/usr/bin/env node

/**
 * organize-output.mjs — one review folder per evaluated job, named by score.
 *
 * For every reports/NNN-*.md that carries a score, keeps a folder
 *
 *   output/{score}_{NNN}-{company}-{role}/
 *
 * so sorting output/ by name (descending) puts the best matches first. Each folder holds:
 *   - the markdown CV draft for that report, MOVED in from output/ (the folder copy is
 *     the one the candidate edits; the report's CV/PDF line is rewritten to point at it)
 *   - a hardlink of the report ({NNN}-{company}-report.md): the same file as
 *     reports/NNN-*.md, which stays where the tracker links it
 *   - hardlinks of any rendered output/NNN-*.pdf / .html, which stay at the path
 *     data/pdf-index.tsv records
 *
 * A score change renames the folder. Idempotent: a re-run only does what is missing.
 * Used by the `hunt` mode (modes/hunt.md) after each evaluation batch.
 *
 * Run: node organize-output.mjs [--dry-run]
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, linkSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { validateFlags } from './lib/cli-flags.mjs';
import { isMainModule } from './lib/is-main-module.mjs';
import { getCareerOpsRoot } from './path-resolver.mjs';

const USAGE = `Usage: node organize-output.mjs [--dry-run]

Groups output/ into one folder per evaluated job, named {score}_{NNN}-{company}-{role}.
Moves each report's markdown CV draft into its folder and hardlinks the report and any
rendered PDF/HTML beside it. Safe to re-run.

  --dry-run   Print what would change, change nothing
  --help      This message`;

/** Lowercase, dash-separated path segment, cut to `max` characters. */
export function slugSegment(value, max) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/, '');
}

/** Folder name for a report, or null when the report has no score or title. */
export function jobFolderName(reportFile, reportText) {
  const text = reportText.replace(/\r\n/g, '\n');
  const scoreMatch = text.match(/\*\*Score:\*\*\s*([0-9]+(?:\.[0-9]+)?)/);
  const titleMatch = text.match(/^#\s*Evaluation:\s*(.+?)\s+[—–-]\s+(.+)$/m);
  if (!scoreMatch || !titleMatch) return null;
  const num = reportFile.slice(0, 3);
  const score = Number(scoreMatch[1]).toFixed(1);
  return `${score}_${num}-${slugSegment(titleMatch[1], 20)}-${slugSegment(titleMatch[2], 40)}`;
}

function sameFile(a, b) {
  try {
    const x = statSync(a);
    const y = statSync(b);
    return x.ino !== 0 && x.ino === y.ino && x.dev === y.dev;
  } catch {
    return false;
  }
}

export function organizeOutput(root, { dryRun = false, log = console.log } = {}) {
  const reportsDir = join(root, 'reports');
  const outDir = join(root, 'output');
  if (!existsSync(reportsDir)) return { folders: 0 };
  if (!dryRun) mkdirSync(outDir, { recursive: true });
  const say = (...parts) => log([dryRun ? '[dry-run]' : '', ...parts].filter(Boolean).join(' '));
  const outEntries = existsSync(outDir) ? readdirSync(outDir, { withFileTypes: true }) : [];
  const folders = outEntries.filter((e) => e.isDirectory()).map((e) => e.name);

  const link = (src, dst) => {
    if (existsSync(dst)) {
      if (!sameFile(src, dst)) say('exists and is not the same file, left alone:', dst);
      return;
    }
    say('link', dst);
    if (!dryRun) linkSync(src, dst);
  };

  let count = 0;
  for (const reportFile of readdirSync(reportsDir).filter((f) => /^\d{3}-.*\.md$/.test(f)).sort()) {
    const num = reportFile.slice(0, 3);
    const reportPath = join(reportsDir, reportFile);
    let text = readFileSync(reportPath, 'utf8');
    const folderName = jobFolderName(reportFile, text);
    if (!folderName) continue;
    count++;
    const companySlug = reportFile.replace(/^\d{3}-/, '').replace(/-\d{4}-\d{2}-\d{2}\.md$/, '').replace(/\.md$/, '');
    const folder = join(outDir, folderName);
    const prior = folders.find((name) => new RegExp(`^[0-9.]+_${num}-`).test(name));

    if (prior && prior !== folderName) {
      say('rename', prior, '->', folderName);
      if (!dryRun) renameSync(join(outDir, prior), folder);
      if (text.includes(`output/${prior}/`)) {
        text = text.split(`output/${prior}/`).join(`output/${folderName}/`);
        if (!dryRun) writeFileSync(reportPath, text);
      }
    } else if (!prior) {
      say('mkdir', folderName);
      if (!dryRun) mkdirSync(folder, { recursive: true });
    }

    for (const entry of outEntries) {
      if (!entry.isFile()) continue;
      const draft = entry.name.match(/^(?:[0-9.]+_)?(\d{3})-(.+\.md)$/);
      if (draft && draft[1] === num) {
        const newName = `${num}-${draft[2]}`;
        say('move', entry.name, '->', `${folderName}/${newName}`);
        if (!dryRun) renameSync(join(outDir, entry.name), join(folder, newName));
        const oldRef = `output/${entry.name}`;
        if (text.includes(oldRef)) {
          text = text.split(oldRef).join(`output/${folderName}/${newName}`);
          if (!dryRun) writeFileSync(reportPath, text);
        }
      } else if (/\.(pdf|html)$/.test(entry.name) && entry.name.startsWith(`${num}-`)) {
        link(join(outDir, entry.name), join(folder, entry.name));
      }
    }
    // Last, so the hardlink points at the report as rewritten above (writeFileSync keeps the inode).
    link(reportPath, join(folder, `${num}-${companySlug}-report.md`));
  }
  return { folders: count };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log(USAGE);
    return;
  }
  validateFlags(args, ['--dry-run', '--help', '-h'], USAGE);
  const { folders } = organizeOutput(getCareerOpsRoot(), { dryRun: args.includes('--dry-run') });
  console.log(`organize-output: ${folders} job folder(s) in output/`);
}

if (isMainModule(import.meta.url)) {
  main().catch((error) => {
    console.error(`organize-output: ${error.message}`);
    process.exitCode = 1;
  });
}
