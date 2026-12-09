#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'apps/server/.data');
const BACKUP_DIR = path.resolve(process.cwd(), 'apps/server/.data.backup');

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

function main() {
  if (!fs.existsSync(BACKUP_DIR) && fs.existsSync(DATA_DIR)) {
    fs.cpSync(DATA_DIR, BACKUP_DIR, { recursive: true });
    console.log(`Created backup at ${BACKUP_DIR}`);
  } else {
    console.log(`Backup already exists at ${BACKUP_DIR}`);
  }

  run('npm run seed:db');
  run('npm run validate:chemistry');
  run('npm run audit:db');
  run('node scripts/complete_organic_reaction_reagent_audit.mjs');
}

main();
