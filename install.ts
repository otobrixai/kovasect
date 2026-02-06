#!/usr/bin/env tsx
import { mkdirSync, writeFileSync } from 'fs';

const dirs = ['.agent/protocols', 'core', 'execution', 'apps/web', 'apps/api'];
dirs.forEach(dir => mkdirSync(dir, { recursive: true }));

writeFileSync('package.json', JSON.stringify({
  scripts: {
    "agent:status": "tsx execution/mode-switcher.ts --status",
    "agent:commit": "tsx execution/mode-switcher.ts --to=COMMIT",
    "agent:explore": "tsx execution/mode-switcher.ts --to=EXPLORE"
  }
}, null, 2));

console.log('✅ System installed');