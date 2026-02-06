#!/usr/bin/env tsx
/**
 * STRUCTURE VALIDATOR
 * Validates monorepo layout compliance
 * Usage: validate_structure.ts [--fix]
 */

import { existsSync, readFileSync, readdirSync, statSync, rmdirSync } from 'fs';
import { resolve, join } from 'path';

const root = process.cwd();
const fix = process.argv.includes('--fix');
const errors: string[] = [];

// Check 1: Root has package.json with workspaces
const rootPkg = resolve(root, 'package.json');
if (!existsSync(rootPkg)) {
  errors.push('Missing root package.json');
} else {
  const pkg = JSON.parse(readFileSync(rootPkg, 'utf-8'));
  if (!pkg.workspaces && !existsSync(resolve(root, 'pnpm-workspace.yaml'))) {
    errors.push('No workspace configuration (npm/pnpm workspaces)');
  }
}

// Check 2: Core directory exists and has schema.ts
if (!existsSync(resolve(root, 'core/schema.ts'))) {
  errors.push('Missing core/schema.ts (SSOT)');
}

// Check 3: Apps directory structure
const appsDir = resolve(root, 'apps');
if (existsSync(appsDir)) {
  const apps = readdirSync(appsDir).filter(f => statSync(join(appsDir, f)).isDirectory());
  
  apps.forEach(app => {
    // Check for rogue node_modules
    const nm = join(appsDir, app, 'node_modules');
    if (existsSync(nm)) {
      errors.push(`Rogue node_modules in apps/${app} - should be hoisted to root`);
      
      if (fix) {
        try {
          rmdirSync(nm, { recursive: true });
          console.log(`   Fixed: Removed apps/${app}/node_modules`);
        } catch (e) {
          console.log(`   Failed to remove apps/${app}/node_modules`);
        }
      }
    }
    
    // Check for package.json
    if (!existsSync(join(appsDir, app, 'package.json'))) {
      errors.push(`Missing package.json in apps/${app}`);
    }
  });
}

// Check 4: .agent directory exists
if (!existsSync(resolve(root, '.agent'))) {
  errors.push('Missing .agent directory');
}

// Check 5: Execution tools exist
['guardian', 'surgeon', 'rollback', 'mode-switcher'].forEach(tool => {
  if (!existsSync(resolve(root, `execution/${tool}.ts`))) {
    errors.push(`Missing execution/${tool}.ts`);
  }
});

if (errors.length > 0) {
  console.log('❌ Structure violations:');
  errors.forEach(e => console.log(`   • ${e}`));
  process.exit(1);
}

console.log('✅ Structure valid');
process.exit(0);