#!/usr/bin/env tsx
/**
 * SYSTEM INITIALIZER
 * One-time setup for Solo Agentic System
 * Usage: init.ts --project="MyApp"
 */

import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const project = process.argv.find(a => a.startsWith('--project='))?.replace('--project=', '') || 'my-project';
const root = process.cwd();

console.log(`🚀 Initializing Solo Agentic System for: ${project}\n`);

// Create directory structure
const dirs = [
  '.agent/protocols',
  '.agent/recovery/snapshots',
  '.agent/recovery/incidents',
  '.agent/context',
  'core',
  'execution',
  'apps/web',
  'apps/api'
];

dirs.forEach(dir => {
  const path = resolve(root, dir);
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
    console.log(`  📁 ${dir}`);
  }
});

// Create core schema template
writeFileSync(resolve(root, 'core/schema.ts'), `// Single Source of Truth (SSOT)
// Add your domain types here - they are sacred in COMMIT mode

export interface User {
  id: string;
  email: string;
  createdAt: Date;
}

// Example Zod schema (install zod: npm i zod)
// import { z } from 'zod';
// export const UserSchema = z.object({
//   id: z.string(),
//   email: z.string().email(),
//   createdAt: z.date()
// });
`);

// Create initial OS state
writeFileSync(resolve(root, '.agent/OS.md'), `# Agent Operating State
updated: ${new Date().toISOString()}

mode: EXPLORE
phase: 0
confidence: HIGH

## Constraints Active
- Schema: MUTABLE
- Types: Duplicates OK
- Tests: Optional
- Validation: WARN
- Auto-Heal: ON

## Next Actions
1. Define your core schemas in core/schema.ts
2. Build features in EXPLORE mode
3. Switch to COMMIT when ready: mode-switcher.ts --to=COMMIT
`);

console.log('\n✅ System initialized');
console.log('\nNext steps:');
console.log('  1. npm install (install your stack)');
console.log('  2. Define schemas in core/schema.ts');
console.log('  3. Start building in EXPLORE mode');
console.log('  4. Switch to COMMIT when stable');
console.log('\nCommands:');
console.log('  tsx execution/mode-switcher.ts --status');
console.log('  tsx execution/rollback.ts --list');